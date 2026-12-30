-- Davoud Dec 30, 2026: «نه مال مجموعه رو بردار و بخش ها
-- مستقل باشند» + «بازه ای آزاد برای مجموعه باشه و بخش ها
-- ارث ببرند» (branch override allowed, default inherit).
-- Working hours: branch only. This copies legacy org hours
-- into branches that still have none (preserving effective
-- hours), then removes the org copy. Branch with no hours:
-- no auto clock-out. Idempotent; run once in SQL Editor.
begin;

alter table public.branches
  add column if not exists clock_rounding text;
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'branches_clock_rounding_check'
      and conrelid = 'public.branches'::regclass
  ) then
    alter table public.branches
      add constraint branches_clock_rounding_check
      check (clock_rounding is null
        or clock_rounding in ('free','interval15'));
  end if;
end $$;

-- Materialize inherited org hours into independent branches.
update public.branches b
set working_hours = o.payroll_rules -> 'workingHours'
from public.organizations o
where o.id = b.org_id
  and b.working_hours is null
  and public.valid_working_hours(
        o.payroll_rules -> 'workingHours');

-- Org working hours removed; clockRounding stays org-level.
update public.organizations
set payroll_rules = payroll_rules - 'workingHours'
where payroll_rules ? 'workingHours';

create or replace function
public.set_org_clock_rounding(p_org uuid, p_rounding text)
returns text
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(p_rounding,'free') not in ('free','interval15') then
    raise exception 'bad_clock_rounding';
  end if;
  if not public.can_set_pay_period(p_org) then
    raise exception 'not_allowed';
  end if;
  update public.organizations
  set payroll_rules =
    (coalesce(payroll_rules, '{}'::jsonb) - 'workingHours')
    || jsonb_build_object(
       'clockRounding', coalesce(p_rounding,'free'))
  where id = p_org;
  if not found then raise exception 'not_allowed'; end if;
  return coalesce(p_rounding,'free');
end;
$$;
revoke all on function public.set_org_clock_rounding(uuid, text)
  from public;
grant execute on function public.set_org_clock_rounding(uuid, text)
  to authenticated;

create or replace function
public.set_branch_clock_rounding(p_branch uuid, p_rounding text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org uuid;
begin
  if p_rounding is not null
     and p_rounding not in ('free','interval15') then
    raise exception 'bad_clock_rounding';
  end if;
  select org_id into v_org from public.branches where id = p_branch;
  if v_org is null or not public.can_set_pay_period(v_org) then
    raise exception 'not_allowed';
  end if;
  update public.branches set clock_rounding = p_rounding
  where id = p_branch;
  return p_rounding;
end;
$$;
revoke all on function
  public.set_branch_clock_rounding(uuid, text) from public;
grant execute on function
  public.set_branch_clock_rounding(uuid, text) to authenticated;

create or replace function public.guard_branch_clock_rounding()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then return new; end if;
  if tg_op = 'INSERT' then
    if new.clock_rounding is not null
       and not public.can_set_pay_period(new.org_id) then
      raise exception 'not_allowed';
    end if;
  elsif old.clock_rounding is distinct from new.clock_rounding
        and not public.can_set_pay_period(old.org_id) then
    raise exception 'not_allowed';
  end if;
  return new;
end;
$$;
drop trigger if exists branches_guard_clock_rounding
  on public.branches;
create trigger branches_guard_clock_rounding
before insert or update of clock_rounding on public.branches
for each row execute function public.guard_branch_clock_rounding();

drop function if exists
  public.set_org_working_hours(uuid, jsonb, text);

-- Sweep: branch hours only + branch timezone + overtime exception.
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
  if not exists (
    select 1 from public.organizations o where o.id = p_org
  ) then return; end if;

  for r in
    select rec.id, rec.user_id, rec.branch_id, rec.clock_in,
           rec.record_date,
           b.working_hours as hours,
           b.name as bname,
           coalesce(
             nullif(trim(concat_ws(' ',
               pr.first_name, pr.last_name)), ''),
             pr.display_name, '') as mname,
           coalesce(nullif(b.timezone, ''),
                    nullif(o.timezone, ''),
                    'America/Toronto') as tz,
           (coalesce(m.overtime_allowed, false)
            or exists (
              select 1 from public.overtime_exceptions x
              where x.org_id = rec.org_id
                and rec.record_date between x.starts_on and x.ends_on
                and (x.scope = 'all'
                     or (x.scope = 'branch'
                         and x.branch_id = rec.branch_id)
                     or (x.scope = 'members'
                         and m.id = any(x.membership_ids)))
            )) as overtime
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
    v_tz := r.tz;
    if not exists (
      select 1 from pg_timezone_names where name = v_tz
    ) then
      v_tz := 'America/Toronto';
    end if;
    v_now_local := now() at time zone v_tz;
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

commit;
