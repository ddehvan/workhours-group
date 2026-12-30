-- Davoud Dec 30, 2026: «ساعات کاری بخش وابسته به ساعت زمانی
-- بخش» + «مجوز اضافه کاری ... برای یک روز خاص ... مانند
-- پورسانت استثنا» / «روز های خاص».
-- branches.timezone null = همان پیش‌فرض مجموعه (org timezone).
-- Overtime exception: one/several members, a branch, or all,
-- for a specific day or date range; counts like standing
-- overtime permission in the auto clock-out sweep.
-- Idempotent; run once in Supabase SQL Editor BEFORE 5.75 saves.
begin;

alter table public.branches
  add column if not exists timezone text;

create or replace function public.valid_timezone_name(p text)
returns boolean
language sql
stable
set search_path = public
as $$
  select p is null or exists (
    select 1 from pg_timezone_names where name = p);
$$;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'branches_timezone_check'
      and conrelid = 'public.branches'::regclass
  ) then
    alter table public.branches
      add constraint branches_timezone_check
      check (timezone is null or char_length(timezone) <= 80);
  end if;
end $$;

create or replace function
public.set_branch_timezone(p_branch uuid, p_timezone text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org uuid;
begin
  if not public.valid_timezone_name(p_timezone) then
    raise exception 'bad_timezone';
  end if;
  select org_id into v_org from public.branches where id = p_branch;
  if v_org is null or not public.can_set_pay_period(v_org) then
    raise exception 'not_allowed';
  end if;
  update public.branches set timezone = p_timezone
  where id = p_branch;
  return p_timezone;
end;
$$;
revoke all on function public.set_branch_timezone(uuid, text)
  from public;
grant execute on function public.set_branch_timezone(uuid, text)
  to authenticated;

create or replace function public.guard_branch_timezone()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.valid_timezone_name(new.timezone) then
    raise exception 'bad_timezone';
  end if;
  if auth.uid() is null then return new; end if;
  if tg_op = 'INSERT' then
    if new.timezone is not null
       and not public.can_set_pay_period(new.org_id) then
      raise exception 'not_allowed';
    end if;
  elsif old.timezone is distinct from new.timezone
        and not public.can_set_pay_period(old.org_id) then
    raise exception 'not_allowed';
  end if;
  return new;
end;
$$;
drop trigger if exists branches_guard_timezone on public.branches;
create trigger branches_guard_timezone
before insert or update of timezone on public.branches
for each row execute function public.guard_branch_timezone();

create table if not exists public.overtime_exceptions (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id)
    on delete cascade,
  scope text not null check (scope in ('all','branch','members')),
  branch_id uuid references public.branches(id) on delete cascade,
  membership_ids uuid[] not null default '{}',
  starts_on date not null,
  ends_on date not null,
  created_by uuid,
  created_at timestamptz not null default now(),
  check (ends_on >= starts_on),
  check ((scope = 'branch') = (branch_id is not null)),
  check (scope <> 'members' or cardinality(membership_ids) > 0)
);
alter table public.overtime_exceptions
  enable row level security;

create or replace function
public.list_overtime_exceptions(p_org uuid)
returns table (
  id uuid, org_id uuid, scope text, branch_id uuid,
  membership_ids uuid[], member_names text[],
  starts_on date, ends_on date)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.can_set_pay_period(p_org) then return; end if;
  return query
    select x.id, x.org_id, x.scope, x.branch_id,
      x.membership_ids,
      coalesce((
        select array_agg(coalesce(
          nullif(trim(concat_ws(' ', pr.first_name, pr.last_name)), ''),
          pr.display_name, '') order by pr.display_name)
        from public.memberships m
        join public.profiles pr on pr.id = m.user_id
        where m.id = any(x.membership_ids)), '{}'::text[]),
      x.starts_on, x.ends_on
    from public.overtime_exceptions x
    where x.org_id = p_org
    order by x.starts_on desc, x.created_at desc;
end;
$$;
revoke all on function public.list_overtime_exceptions(uuid)
  from public;
grant execute on function public.list_overtime_exceptions(uuid)
  to authenticated;

create or replace function
public.save_overtime_exception(
  p_id uuid, p_org uuid, p_scope text, p_branch uuid,
  p_members uuid[], p_starts_on date, p_ends_on date)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if not public.can_set_pay_period(p_org) then
    raise exception 'not_allowed';
  end if;
  if p_scope not in ('all','branch','members')
     or p_starts_on is null or p_ends_on is null
     or p_ends_on < p_starts_on
     or (p_scope = 'branch' and p_branch is null)
     or (p_scope = 'members'
         and coalesce(cardinality(p_members), 0) = 0) then
    raise exception 'bad_overtime_exception';
  end if;
  if p_scope = 'branch' and not exists (
    select 1 from public.branches b
    where b.id = p_branch and b.org_id = p_org) then
    raise exception 'bad_overtime_exception';
  end if;
  if p_scope = 'members' and exists (
    select 1 from unnest(p_members) as mid
    where not exists (
      select 1 from public.memberships m
      where m.id = mid and m.org_id = p_org and m.active)) then
    raise exception 'bad_overtime_exception';
  end if;
  if p_id is null then
    insert into public.overtime_exceptions
      (org_id, scope, branch_id, membership_ids,
       starts_on, ends_on, created_by)
    values (p_org, p_scope,
      case when p_scope = 'branch' then p_branch end,
      case when p_scope = 'members' then p_members else '{}' end,
      p_starts_on, p_ends_on, auth.uid())
    returning id into v_id;
  else
    update public.overtime_exceptions
    set scope = p_scope,
        branch_id = case when p_scope = 'branch' then p_branch end,
        membership_ids = case when p_scope = 'members'
                              then p_members else '{}' end,
        starts_on = p_starts_on, ends_on = p_ends_on
    where id = p_id and org_id = p_org
    returning id into v_id;
    if v_id is null then raise exception 'not_allowed'; end if;
  end if;
  return v_id;
end;
$$;
revoke all on function public.save_overtime_exception(
  uuid, uuid, text, uuid, uuid[], date, date) from public;
grant execute on function public.save_overtime_exception(
  uuid, uuid, text, uuid, uuid[], date, date) to authenticated;

create or replace function
public.delete_overtime_exception(p_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org uuid;
begin
  select org_id into v_org from public.overtime_exceptions
  where id = p_id;
  if v_org is null or not public.can_set_pay_period(v_org) then
    raise exception 'not_allowed';
  end if;
  delete from public.overtime_exceptions where id = p_id;
  return true;
end;
$$;
revoke all on function public.delete_overtime_exception(uuid)
  from public;
grant execute on function public.delete_overtime_exception(uuid)
  to authenticated;

-- Sweep: branch timezone (fallback org) + overtime exception.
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
           coalesce(b.working_hours,
                    o.payroll_rules -> 'workingHours') as hours,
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
