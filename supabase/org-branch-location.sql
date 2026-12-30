-- Davoud Dec 30, 2026: country + province/state.
-- Organization default in organizations.payroll_rules.location,
-- branch override in branches.location (null = follow org).
-- Same four roles as pay period may change it; program manager
-- may set it in organization create/edit. Idempotent; run once
-- in the Supabase SQL Editor BEFORE publishing ورژن 5.72.
begin;

alter table public.branches
  add column if not exists location jsonb;

create or replace function public.valid_location(p jsonb)
returns boolean
language plpgsql
immutable
set search_path = public
as $$
begin
  if p is null then return true; end if;
  if jsonb_typeof(p) <> 'object' then return false; end if;
  if coalesce(p ->> 'country', '') !~ '^[A-Z]{2}$' then
    return false;
  end if;
  if p ? 'region'
     and jsonb_typeof(p -> 'region') not in ('string', 'null') then
    return false;
  end if;
  if char_length(coalesce(p ->> 'region', '')) > 80 then
    return false;
  end if;
  return true;
end;
$$;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'branches_location_check'
      and conrelid = 'public.branches'::regclass
  ) then
    alter table public.branches
      add constraint branches_location_check
      check (public.valid_location(location));
  end if;
end $$;

create or replace function
public.set_org_location(p_org uuid, p_location jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_location is null or not public.valid_location(p_location) then
    raise exception 'bad_location';
  end if;
  if not public.can_set_pay_period(p_org) then
    raise exception 'not_allowed';
  end if;
  update public.organizations
  set payroll_rules =
    coalesce(payroll_rules, '{}'::jsonb)
    || jsonb_build_object('location', p_location)
  where id = p_org;
  if not found then raise exception 'not_allowed'; end if;
  return p_location;
end;
$$;
revoke all on function public.set_org_location(uuid, jsonb)
  from public;
grant execute on function public.set_org_location(uuid, jsonb)
  to authenticated;

create or replace function
public.set_branch_location(p_branch uuid, p_location jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org uuid;
begin
  if not public.valid_location(p_location) then
    raise exception 'bad_location';
  end if;
  select org_id into v_org from public.branches where id = p_branch;
  if v_org is null or not public.can_set_pay_period(v_org) then
    raise exception 'not_allowed';
  end if;
  update public.branches set location = p_location where id = p_branch;
  return p_location;
end;
$$;
revoke all on function public.set_branch_location(uuid, jsonb)
  from public;
grant execute on function public.set_branch_location(uuid, jsonb)
  to authenticated;

-- Direct-API guards: same roles, program manager allowed for org.
create or replace function public.guard_org_location()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then return new; end if;
  if (old.payroll_rules -> 'location')
       is distinct from (new.payroll_rules -> 'location')
     and not public.is_owner()
     and not public.can_set_pay_period(old.id) then
    raise exception 'not_allowed';
  end if;
  if not public.valid_location(new.payroll_rules -> 'location') then
    raise exception 'bad_location';
  end if;
  return new;
end;
$$;
drop trigger if exists organizations_guard_location
  on public.organizations;
create trigger organizations_guard_location
before update of payroll_rules on public.organizations
for each row execute function public.guard_org_location();

create or replace function public.guard_branch_location()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then return new; end if;
  if tg_op = 'INSERT' then
    if new.location is not null
       and not public.can_set_pay_period(new.org_id) then
      raise exception 'not_allowed';
    end if;
  elsif old.location is distinct from new.location
        and not public.can_set_pay_period(old.org_id) then
    raise exception 'not_allowed';
  end if;
  return new;
end;
$$;
drop trigger if exists branches_guard_location on public.branches;
create trigger branches_guard_location
before insert or update of location on public.branches
for each row execute function public.guard_branch_location();

commit;
