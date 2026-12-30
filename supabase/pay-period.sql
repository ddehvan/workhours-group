-- Davoud Dec 30, 2026: pay-period hierarchy.
-- Organization default in organizations.payroll_rules.payPeriod
-- (set from تعاریف, not تنظیمات مجموعه), branch override in
-- branches.pay_period (null = inherit), person override in
-- memberships.pay_settings.payPeriod (absent = inherit).
-- Only مدیر مجموعه، معاون، مدیر فروش، حسابدار may change any
-- level; معاون cannot change مدیر مجموعه's own period;
-- مدیر برنامه is excluded. Idempotent; run once in the
-- Supabase SQL Editor BEFORE publishing ورژن 5.55 / DEV 3.63.
begin;

alter table public.branches
  add column if not exists pay_period jsonb;

create or replace function public.valid_pay_period(p jsonb)
returns boolean
language plpgsql
immutable
set search_path = public
as $$
declare
  v_anchor text;
begin
  if p is null then return true; end if;
  if jsonb_typeof(p) <> 'object' then return false; end if;
  if p ->> 'type' = 'daily' then return true; end if;
  if p ->> 'type' = 'weekly' then
    return coalesce(p ->> 'weekStart', '') ~ '^[0-6]$';
  end if;
  if p ->> 'type' in ('biweekly', 'monthly') then
    v_anchor := p ->> 'anchor';
    if coalesce(v_anchor, '') !~ '^\d{4}-\d{2}-\d{2}$' then
      return false;
    end if;
    begin
      perform v_anchor::date;
    exception when others then
      return false;
    end;
    return true;
  end if;
  return false;
end;
$$;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'branches_pay_period_check'
      and conrelid = 'public.branches'::regclass
  ) then
    alter table public.branches
      add constraint branches_pay_period_check
      check (public.valid_pay_period(pay_period));
  end if;
end $$;

create or replace function public.can_set_pay_period(p_org uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null
    and not public.is_owner()
    and exists (
      select 1 from public.memberships m
      where m.org_id = p_org
        and m.user_id = auth.uid()
        and m.active
        and m.role in
          ('manager', 'assistant_manager', 'sales_manager', 'accountant')
    );
$$;
revoke all on function public.can_set_pay_period(uuid) from public;
grant execute on function public.can_set_pay_period(uuid)
  to authenticated;

create or replace function
public.can_set_pay_period_for(p_membership uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.memberships target
    join public.memberships caller
      on caller.org_id = target.org_id
     and caller.user_id = auth.uid()
     and caller.active
    where target.id = p_membership
      and not public.is_owner()
      and caller.role in
        ('manager', 'assistant_manager', 'sales_manager', 'accountant')
      and not (caller.role = 'assistant_manager'
               and target.role = 'manager')
  );
$$;
revoke all on function public.can_set_pay_period_for(uuid) from public;
grant execute on function public.can_set_pay_period_for(uuid)
  to authenticated;

create or replace function
public.set_org_pay_period(p_org uuid, p_period jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_period is null or not public.valid_pay_period(p_period) then
    raise exception 'bad_pay_period';
  end if;
  if not public.can_set_pay_period(p_org) then
    raise exception 'not_allowed';
  end if;
  update public.organizations
  set payroll_rules =
    coalesce(payroll_rules, '{}'::jsonb)
    || jsonb_build_object('payPeriod', p_period)
    || case when p_period ->> 'type' = 'weekly'
         then jsonb_build_object(
           'weekStart', (p_period ->> 'weekStart')::int)
         else '{}'::jsonb end
  where id = p_org;
  if not found then raise exception 'not_allowed'; end if;
  return p_period;
end;
$$;
revoke all on function public.set_org_pay_period(uuid, jsonb)
  from public;
grant execute on function public.set_org_pay_period(uuid, jsonb)
  to authenticated;

create or replace function
public.set_branch_pay_period(p_branch uuid, p_period jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org uuid;
begin
  if not public.valid_pay_period(p_period) then
    raise exception 'bad_pay_period';
  end if;
  select org_id into v_org from public.branches where id = p_branch;
  if v_org is null or not public.can_set_pay_period(v_org) then
    raise exception 'not_allowed';
  end if;
  update public.branches set pay_period = p_period where id = p_branch;
  return p_period;
end;
$$;
revoke all on function public.set_branch_pay_period(uuid, jsonb)
  from public;
grant execute on function public.set_branch_pay_period(uuid, jsonb)
  to authenticated;

create or replace function
public.set_member_pay_period(p_membership uuid, p_period jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.valid_pay_period(p_period) then
    raise exception 'bad_pay_period';
  end if;
  if not public.can_set_pay_period_for(p_membership) then
    raise exception 'not_allowed';
  end if;
  update public.memberships
  set pay_settings = case
    when p_period is null
      then coalesce(pay_settings, '{}'::jsonb) - 'payPeriod'
    else coalesce(pay_settings, '{}'::jsonb)
         || jsonb_build_object('payPeriod', p_period)
  end
  where id = p_membership;
  if not found then raise exception 'not_allowed'; end if;
  return p_period;
end;
$$;
revoke all on function public.set_member_pay_period(uuid, jsonb)
  from public;
grant execute on function public.set_member_pay_period(uuid, jsonb)
  to authenticated;

-- Person overrides for everyone the caller may report on (plus
-- self), so report ranges follow the effective setting even
-- without financial-view access to amounts.
create or replace function public.pay_periods(p_org uuid)
returns table (membership_id uuid, pay_period jsonb)
language sql
stable
security definer
set search_path = public
as $$
  select m.id, m.pay_settings -> 'payPeriod'
  from public.memberships m
  where m.org_id = p_org
    and m.active
    and m.pay_settings ? 'payPeriod'
    and not public.is_owner()
    and (m.user_id = auth.uid()
         or public.can_report_view_member(m.id)
         or public.can_set_pay_period(p_org));
$$;
revoke all on function public.pay_periods(uuid) from public;
grant execute on function public.pay_periods(uuid) to authenticated;

-- Direct-API guards: changing a pay period outside the RPCs is
-- held to the same four roles.
create or replace function public.guard_org_pay_period()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then return new; end if;
  if (old.payroll_rules -> 'payPeriod')
       is distinct from (new.payroll_rules -> 'payPeriod')
     and not public.can_set_pay_period(old.id) then
    raise exception 'not_allowed';
  end if;
  if not public.valid_pay_period(new.payroll_rules -> 'payPeriod') then
    raise exception 'bad_pay_period';
  end if;
  return new;
end;
$$;
drop trigger if exists organizations_guard_pay_period
  on public.organizations;
create trigger organizations_guard_pay_period
before update of payroll_rules on public.organizations
for each row execute function public.guard_org_pay_period();

create or replace function public.guard_branch_pay_period()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then return new; end if;
  if tg_op = 'INSERT' then
    if new.pay_period is not null
       and not public.can_set_pay_period(new.org_id) then
      raise exception 'not_allowed';
    end if;
  elsif old.pay_period is distinct from new.pay_period
        and not public.can_set_pay_period(old.org_id) then
    raise exception 'not_allowed';
  end if;
  return new;
end;
$$;
drop trigger if exists branches_guard_pay_period on public.branches;
create trigger branches_guard_pay_period
before insert or update of pay_period on public.branches
for each row execute function public.guard_branch_pay_period();

-- Replace the pay-settings guard: financial editors keep their
-- access to rate/percent/tax, but the payPeriod key inside
-- pay_settings may only change by the four pay-period roles;
-- those roles may change payPeriod alone even without
-- financial-edit access (e.g. مدیر فروش).
create or replace function public.guard_member_pay_settings()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  period_changed boolean;
  rest_changed boolean;
begin
  if new.pay_settings is distinct from old.pay_settings
     and auth.uid() is not null then
    period_changed :=
      (old.pay_settings -> 'payPeriod')
        is distinct from (new.pay_settings -> 'payPeriod');
    rest_changed :=
      (coalesce(old.pay_settings, '{}'::jsonb) - 'payPeriod')
        is distinct from
      (coalesce(new.pay_settings, '{}'::jsonb) - 'payPeriod');
    if period_changed
       and not public.can_set_pay_period_for(old.id) then
      -- keep the old period, allow the rest if otherwise allowed
      new.pay_settings :=
        (coalesce(new.pay_settings, '{}'::jsonb) - 'payPeriod')
        || case when old.pay_settings ? 'payPeriod'
             then jsonb_build_object(
               'payPeriod', old.pay_settings -> 'payPeriod')
             else '{}'::jsonb end;
    end if;
    if rest_changed
       and not public.can_edit_financial_member(old.id) then
      new.pay_settings := old.pay_settings;
    end if;
    if not public.valid_pay_period(new.pay_settings -> 'payPeriod') then
      raise exception 'bad_pay_period';
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists memberships_guard_pay on public.memberships;
create trigger memberships_guard_pay
before update of pay_settings on public.memberships
for each row execute function public.guard_member_pay_settings();

-- Saving personal settings must not wipe the person pay period
-- stored on the membership.
create or replace function public.guard_user_pay_settings()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  pay jsonb;
  target_org_id uuid;
begin
  select m.pay_settings, m.org_id
  into pay, target_org_id
  from public.memberships m
  where m.user_id = new.user_id
    and m.org_id = new.org_id
    and m.active
  limit 1;
  if pay is null then
    return new;
  end if;
  if auth.uid() = new.user_id
     and (public.my_role(target_org_id) = 'manager'
          or public.has_financial_permission(
               target_org_id, new.user_id)) then
    update public.memberships m
    set pay_settings =
      coalesce(new.settings -> 'personalSettings', '{}'::jsonb)
      || case when pay ? 'payPeriod'
           then jsonb_build_object('payPeriod', pay -> 'payPeriod')
           else '{}'::jsonb end
    where m.user_id = new.user_id
      and m.org_id = target_org_id
      and m.active;
    return new;
  end if;
  new.settings := jsonb_set(
    coalesce(new.settings, '{}'::jsonb),
    '{personalSettings}',
    coalesce(new.settings -> 'personalSettings', '{}'::jsonb)
    || jsonb_build_object(
      'rate', pay -> 'rate',
      'percent', pay -> 'percent',
      'taxRate', pay -> 'taxRate',
      'anchor', pay -> 'anchor'));
  return new;
end;
$$;
drop trigger if exists user_settings_guard_pay
  on public.user_settings;
create trigger user_settings_guard_pay
before insert or update on public.user_settings
for each row execute function public.guard_user_pay_settings();

notify pgrst, 'reload schema';
commit;
