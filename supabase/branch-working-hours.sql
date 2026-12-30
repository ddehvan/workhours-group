-- Davoud Dec 30, 2026: «ساعت کاری برای هر بخش»
-- Org default in organizations.payroll_rules.workingHours,
-- branch override in branches.working_hours (null = inherit).
-- No clock-out by branch end -> auto clock-out stamped at
-- that end, records.auto_clock_out = true (red in reports),
-- manager warning. Overtime permission waits until 3 hours
-- before the NEXT working-hours start («یک روز نه تا یک
-- ۳ ساعت مانده به شروع ساعت کاری»).
-- Idempotent; run once in Supabase SQL Editor.
begin;

alter table public.branches
  add column if not exists working_hours jsonb;
alter table public.records
  add column if not exists auto_clock_out boolean not null
  default false;
alter table public.memberships
  add column if not exists overtime_allowed boolean not null
  default false;

create or replace function public.valid_working_hours(p jsonb)
returns boolean
language plpgsql
immutable
set search_path = public
as $$
declare
  d int;
  spec jsonb;
begin
  if p is null then return true; end if;
  if jsonb_typeof(p) <> 'object'
     or jsonb_typeof(p -> 'days') <> 'object' then
    return false;
  end if;
  for d in 0..6 loop
    spec := p -> 'days' -> d::text;
    if spec is null or jsonb_typeof(spec) = 'null' then
      continue;
    end if;
    if jsonb_typeof(spec) <> 'object'
       or coalesce(spec ->> 'start', '')
            !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
       or coalesce(spec ->> 'end', '')
            !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
       or spec ->> 'start' = spec ->> 'end' then
      return false;
    end if;
  end loop;
  return true;
end;
$$;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'branches_working_hours_check'
      and conrelid = 'public.branches'::regclass
  ) then
    alter table public.branches
      add constraint branches_working_hours_check
      check (public.valid_working_hours(working_hours));
  end if;
end $$;

create or replace function
public.set_org_working_hours(
  p_org uuid, p_hours jsonb,
  p_rounding text default 'free')
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_hours is null
     or not public.valid_working_hours(p_hours)
     or coalesce(p_rounding, 'free')
          not in ('free', 'interval15') then
    raise exception 'bad_working_hours';
  end if;
  if not public.can_set_pay_period(p_org) then
    raise exception 'not_allowed';
  end if;
  update public.organizations
  set payroll_rules =
    coalesce(payroll_rules, '{}'::jsonb)
    || jsonb_build_object(
       'workingHours', p_hours,
       'clockRounding', coalesce(p_rounding, 'free'))
  where id = p_org;
  if not found then raise exception 'not_allowed'; end if;
  return p_hours;
end;
$$;
revoke all on function
  public.set_org_working_hours(uuid, jsonb, text) from public;
grant execute on function
  public.set_org_working_hours(uuid, jsonb, text) to authenticated;

create or replace function
public.set_branch_working_hours(p_branch uuid, p_hours jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org uuid;
begin
  if not public.valid_working_hours(p_hours) then
    raise exception 'bad_working_hours';
  end if;
  select org_id into v_org from public.branches
  where id = p_branch;
  if v_org is null
     or not public.can_set_pay_period(v_org) then
    raise exception 'not_allowed';
  end if;
  update public.branches set working_hours = p_hours
  where id = p_branch;
  return p_hours;
end;
$$;
revoke all on function
  public.set_branch_working_hours(uuid, jsonb) from public;
grant execute on function
  public.set_branch_working_hours(uuid, jsonb) to authenticated;

create or replace function public.guard_org_working_hours()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then return new; end if;
  if (old.payroll_rules -> 'workingHours')
       is distinct from (new.payroll_rules -> 'workingHours')
     and not public.is_owner()
     and not public.can_set_pay_period(old.id) then
    raise exception 'not_allowed';
  end if;
  if not public.valid_working_hours(
       new.payroll_rules -> 'workingHours') then
    raise exception 'bad_working_hours';
  end if;
  return new;
end;
$$;
drop trigger if exists organizations_guard_working_hours
  on public.organizations;
create trigger organizations_guard_working_hours
before update of payroll_rules on public.organizations
for each row execute function public.guard_org_working_hours();

create or replace function public.guard_branch_working_hours()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then return new; end if;
  if tg_op = 'INSERT' then
    if new.working_hours is not null
       and not public.can_set_pay_period(new.org_id) then
      raise exception 'not_allowed';
    end if;
  elsif old.working_hours is distinct from new.working_hours
        and not public.can_set_pay_period(old.org_id) then
    raise exception 'not_allowed';
  end if;
  return new;
end;
$$;
drop trigger if exists branches_guard_working_hours
  on public.branches;
create trigger branches_guard_working_hours
before insert or update of working_hours on public.branches
for each row execute function public.guard_branch_working_hours();

create or replace function public.overtime_members(p_org uuid)
returns table (membership_id uuid, overtime_allowed boolean)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if public.can_set_pay_period(p_org) then
    return query
      select m.id, m.overtime_allowed
      from public.memberships m
      where m.org_id = p_org and m.active;
  else
    return query
      select m.id, m.overtime_allowed
      from public.memberships m
      where m.org_id = p_org and m.active
        and m.user_id = auth.uid();
  end if;
end;
$$;
revoke all on function public.overtime_members(uuid) from public;
grant execute on function public.overtime_members(uuid)
  to authenticated;

create or replace function
public.set_member_overtime(p_membership uuid, p_allowed boolean)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.can_set_pay_period_for(p_membership) then
    raise exception 'not_allowed';
  end if;
  update public.memberships
  set overtime_allowed = coalesce(p_allowed, false)
  where id = p_membership;
  if not found then raise exception 'not_allowed'; end if;
  return coalesce(p_allowed, false);
end;
$$;
revoke all on function
  public.set_member_overtime(uuid, boolean) from public;
grant execute on function
  public.set_member_overtime(uuid, boolean) to authenticated;

create or replace function public.guard_member_overtime()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then return new; end if;
  if old.overtime_allowed is distinct from new.overtime_allowed
     and not public.can_set_pay_period_for(old.id) then
    raise exception 'not_allowed';
  end if;
  return new;
end;
$$;
drop trigger if exists memberships_guard_overtime
  on public.memberships;
create trigger memberships_guard_overtime
before update of overtime_allowed on public.memberships
for each row execute function public.guard_member_overtime();

-- A manual edit of an auto clock-out clears the red flag;
-- the sweep itself sets the flag together with clock_out.
create or replace function public.clear_auto_clock_out_on_edit()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() is not null
     and old.auto_clock_out
     and new.auto_clock_out = old.auto_clock_out
     and new.clock_out is distinct from old.clock_out then
    new.auto_clock_out := false;
  end if;
  return new;
end;
$$;
drop trigger if exists records_clear_auto_clock_out
  on public.records;
create trigger records_clear_auto_clock_out
before update of clock_out on public.records
for each row execute function public.clear_auto_clock_out_on_edit();

create or replace function public.auto_clock_out_sweep(p_org uuid)
returns table (
  record_id uuid, member_name text, branch_name text,
  record_date date, clock_out timestamptz)
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
  v_tz text;
  v_hours jsonb;
  v_local_in timestamp;
  v_now_local timestamp;
  v_end timestamp;
  v_deadline timestamp;
  v_day date;
  v_spec jsonb;
  v_cand timestamp;
  v_start timestamp;
  off int;
  k int;
  v_overtime boolean;
begin
  if auth.uid() is not null then
    if public.is_owner() then
      raise exception 'not_allowed';
    end if;
    if not exists (
      select 1 from public.memberships m
      where m.org_id = p_org and m.user_id = auth.uid()
        and m.active
    ) then
      raise exception 'not_allowed';
    end if;
  end if;
  select coalesce(nullif(o.timezone, ''), 'America/Toronto')
    into v_tz
  from public.organizations o where o.id = p_org;
  if v_tz is null then return; end if;
  if not exists (
    select 1 from pg_timezone_names where name = v_tz
  ) then
    v_tz := 'America/Toronto';
  end if;
  v_now_local := now() at time zone v_tz;

  for r in
    select rec.id, rec.user_id, rec.branch_id, rec.clock_in,
           rec.record_date,
           coalesce(b.working_hours,
                    o.payroll_rules -> 'workingHours') as hours,
           b.name as bname,
           coalesce(
             nullif(trim(concat_ws(' ',
               pr.first_name, pr.last_name)), ''),
             pr.display_name, '') as mname,
           coalesce(m.overtime_allowed, false) as overtime
    from public.records rec
    join public.organizations o on o.id = rec.org_id
    left join public.branches b on b.id = rec.branch_id
    left join public.memberships m
      on m.org_id = rec.org_id and m.user_id = rec.user_id
     and m.active
    left join public.profiles pr on pr.id = rec.user_id
    where rec.org_id = p_org
      and rec.type = 'shift'
      and rec.clock_in is not null
      and rec.clock_out is null
  loop
    v_hours := r.hours;
    if v_hours is null
       or not public.valid_working_hours(v_hours) then
      continue;
    end if;
    v_local_in := r.clock_in at time zone v_tz;
    v_end := null;
    for off in 0..7 loop
      v_day := v_local_in::date + off;
      v_spec := v_hours -> 'days'
        -> extract(dow from v_day)::int::text;
      if v_spec is null
         or jsonb_typeof(v_spec) = 'null' then
        if off = 0 then
          v_end := (v_day + 1)::timestamp;
        end if;
        exit when v_end is not null;
        continue;
      end if;
      v_cand := v_day::timestamp
        + (v_spec ->> 'end')::time
        + case when (v_spec ->> 'end') <= (v_spec ->> 'start')
               then interval '1 day' else interval '0' end;
      if v_cand > v_local_in then
        v_end := v_cand;
        exit;
      end if;
    end loop;
    if v_end is null then continue; end if;

    v_deadline := v_end;
    v_overtime := r.overtime;
    if v_overtime then
      for k in 0..14 loop
        v_day := v_end::date + k;
        v_spec := v_hours -> 'days'
          -> extract(dow from v_day)::int::text;
        if v_spec is null
           or jsonb_typeof(v_spec) = 'null' then
          continue;
        end if;
        v_start := v_day::timestamp
          + (v_spec ->> 'start')::time;
        if v_start > v_end then
          v_deadline := greatest(
            v_end, v_start - interval '3 hours');
          exit;
        end if;
      end loop;
    end if;

    if v_now_local >= v_deadline then
      update public.records rec
      set clock_out = v_end at time zone v_tz,
          auto_clock_out = true
      where rec.id = r.id and rec.clock_out is null;
      if found then
        record_id := r.id;
        member_name := r.mname;
        branch_name := r.bname;
        record_date := r.record_date;
        clock_out := v_end at time zone v_tz;
        return next;
      end if;
    end if;
  end loop;
end;
$$;
revoke all on function public.auto_clock_out_sweep(uuid)
  from public;
grant execute on function public.auto_clock_out_sweep(uuid)
  to authenticated;

create or replace function
public.auto_clock_out_warnings(p_org uuid)
returns table (
  record_id uuid, member_name text, branch_name text,
  record_date date, clock_out timestamptz)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.can_set_pay_period(p_org) then
    return;
  end if;
  return query
    select rec.id,
      coalesce(
        nullif(trim(concat_ws(' ',
          pr.first_name, pr.last_name)), ''),
        pr.display_name, ''),
      b.name, rec.record_date, rec.clock_out
    from public.records rec
    left join public.branches b on b.id = rec.branch_id
    left join public.profiles pr on pr.id = rec.user_id
    where rec.org_id = p_org
      and rec.type = 'shift'
      and rec.auto_clock_out
      and rec.clock_out >= now() - interval '30 days'
    order by rec.clock_out desc
    limit 50;
end;
$$;
revoke all on function public.auto_clock_out_warnings(uuid)
  from public;
grant execute on function public.auto_clock_out_warnings(uuid)
  to authenticated;

create or replace function public.auto_clock_out_all()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  o record;
begin
  for o in select id from public.organizations loop
    perform public.auto_clock_out_sweep(o.id);
  end loop;
end;
$$;
revoke all on function public.auto_clock_out_all() from public;

commit;

-- Server-side every 5 minutes when pg_cron is available;
-- otherwise the app sweep on load/refresh still applies.
do $$
begin
  begin
    create extension if not exists pg_cron;
  exception when others then
    raise notice 'pg_cron unavailable: %', sqlerrm;
  end;
  if exists (
    select 1 from pg_extension where extname = 'pg_cron'
  ) then
    begin
      perform cron.unschedule('payroll-auto-clock-out');
    exception when others then
      null;
    end;
    perform cron.schedule(
      'payroll-auto-clock-out', '*/5 * * * *',
      'select public.auto_clock_out_all()');
  end if;
exception when others then
  raise notice 'pg_cron schedule skipped: %', sqlerrm;
end $$;
