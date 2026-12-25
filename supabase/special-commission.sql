-- Special commission cap for a date range, one branch or whole org.
-- The special percent is the default and maximum for matching sales;
-- the seller may enter less, never more. Branch rule wins over org rule.
-- The percent chosen at sale entry is stored on the sale row itself
-- (records.commission_pct): it is a static snapshot. Editing or
-- deleting a special rule later never rewrites existing sales; only
-- a new sale, or an edit that moves a sale to another date/branch,
-- is checked against the rule in force for that date/branch.
-- Live-schema guard: real tables are public.organizations,
-- public.branches, public.memberships (org_id/user_id/role/active/
-- pay_settings), public.records (org_id/user_id/branch_id/type/
-- record_date/commission_pct) and public.profiles (platform_owner).
-- Optional columns are added only if missing, helper functions are
-- created only if missing, and no parallel/invented tables or
-- bigint ids are ever created. Safe to run more than once.
begin;

do $$
declare r record;
begin
  for r in select * from (values
    ('profiles','platform_owner','boolean not null default false'),
    ('memberships','active','boolean not null default true'),
    ('memberships','scope','text not null default ''self'''),
    ('memberships','pay_settings','jsonb'),
    ('records','commission_pct','numeric')
  ) as v(tbl,col,defn) loop
    if to_regclass('public.'||r.tbl) is not null then
      execute format('alter table public.%I add column if not exists %I %s',
                     r.tbl, r.col, r.defn);
    end if;
  end loop;
end;
$$;

-- Helpers the functions below reference. Each is created only when
-- the live database does not already have it, so the real deployed
-- versions are never replaced by these fallbacks.
do $$
begin
  if to_regprocedure('public.is_owner()') is null then
    execute 'create function public.is_owner() returns boolean '
      || 'language sql stable security definer set search_path = public '
      || 'as $body$ select coalesce((select platform_owner '
      || 'from public.profiles where id = auth.uid()), false) $body$';
  end if;
  if to_regprocedure('public.my_role(uuid)') is null then
    execute 'create function public.my_role(p_org uuid) returns text '
      || 'language sql stable security definer set search_path = public '
      || 'as $body$ select role from public.memberships '
      || 'where org_id = p_org and user_id = auth.uid() and active $body$';
  end if;
  if to_regprocedure('public.is_member(uuid)') is null then
    execute 'create function public.is_member(p_org uuid) returns boolean '
      || 'language sql stable security definer set search_path = public '
      || 'as $body$ select public.is_owner() or exists (select 1 '
      || 'from public.memberships where org_id = p_org '
      || 'and user_id = auth.uid() and active) $body$';
  end if;
  if to_regprocedure('public.sale_commission_cap(uuid,uuid)') is null then
    execute 'create function public.sale_commission_cap('
      || 'p_org uuid, p_user uuid) returns numeric '
      || 'language sql stable security definer set search_path = public '
      || 'as $body$ select greatest(0, coalesce((select '
      || '(m.pay_settings ->> ''percent'')::numeric '
      || 'from public.memberships m where m.org_id = p_org '
      || 'and m.user_id = p_user and m.active limit 1), 0)) $body$';
    execute 'revoke all on function '
      || 'public.sale_commission_cap(uuid,uuid) from public';
    execute 'grant execute on function '
      || 'public.sale_commission_cap(uuid,uuid) to authenticated';
  end if;
  if to_regprocedure('public.has_financial_permission(uuid,uuid)')
       is null then
    execute 'create function public.has_financial_permission('
      || 'p_org uuid, p_user uuid) returns boolean '
      || 'language sql stable security definer set search_path = public '
      || 'as $body$ select coalesce((select m.role = ''manager'' or '
      || 'case when jsonb_typeof(m.perms -> ''edit_financial_settings'') '
      || '= ''boolean'' then '
      || '(m.perms ->> ''edit_financial_settings'')::boolean '
      || 'else false end from public.memberships m '
      || 'where m.org_id = p_org and m.user_id = p_user and m.active '
      || 'limit 1), false) $body$';
    execute 'revoke all on function '
      || 'public.has_financial_permission(uuid,uuid) from public';
    execute 'grant execute on function '
      || 'public.has_financial_permission(uuid,uuid) to authenticated';
  end if;
  if to_regprocedure('public.can_report_manage_member(uuid)') is null then
    execute 'create function public.can_report_manage_member('
      || 'p_membership uuid) returns boolean '
      || 'language plpgsql stable security definer '
      || 'set search_path = public as $body$ '
      || 'declare target public.memberships; caller public.memberships; '
      || 'begin '
      || 'select * into target from public.memberships '
      || 'where id = p_membership; '
      || 'if target.id is null then return false; end if; '
      || 'select * into caller from public.memberships '
      || 'where org_id = target.org_id and user_id = auth.uid() '
      || 'and active; '
      || 'if caller.id is null then return false; end if; '
      || 'return caller.id = target.id or caller.role in '
      || '(''manager'',''assistant_manager'',''accountant'','
      || '''sales_manager''); '
      || 'end; $body$';
    execute 'revoke all on function '
      || 'public.can_report_manage_member(uuid) from public';
    execute 'grant execute on function '
      || 'public.can_report_manage_member(uuid) to authenticated';
  end if;
  if to_regprocedure('public.report_sale_branch_ok(uuid,uuid)')
       is null then
    execute 'create function public.report_sale_branch_ok('
      || 'p_membership uuid, p_branch uuid) returns boolean '
      || 'language plpgsql stable security definer '
      || 'set search_path = public as $body$ '
      || 'declare target public.memberships; '
      || 'begin '
      || 'select * into target from public.memberships '
      || 'where id = p_membership; '
      || 'if target.id is null then return false; end if; '
      || 'if p_branch is null then return not exists (select 1 '
      || 'from public.branches b where b.org_id = target.org_id); '
      || 'end if; '
      || 'return exists (select 1 from public.branches b '
      || 'where b.id = p_branch and b.org_id = target.org_id) '
      || 'and (coalesce(target.scope, ''all'') <> ''branch'' or exists '
      || '(select 1 from public.membership_branches mb '
      || 'where mb.membership_id = target.id '
      || 'and mb.branch_id = p_branch)); '
      || 'end; $body$';
    execute 'revoke all on function '
      || 'public.report_sale_branch_ok(uuid,uuid) from public';
    execute 'grant execute on function '
      || 'public.report_sale_branch_ok(uuid,uuid) to authenticated';
  end if;
end;
$$;

create table if not exists public.special_commissions (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id)
    on delete cascade,
  branch_id uuid references public.branches(id) on delete cascade,
  branch_key uuid generated always as (
    coalesce(branch_id,
      '00000000-0000-0000-0000-000000000000'::uuid)) stored,
  starts_on date not null,
  ends_on date not null,
  percent numeric not null check (percent >= 0 and percent <= 100),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_on >= starts_on)
);
alter table public.special_commissions
  add column if not exists branch_key uuid generated always as (
    coalesce(branch_id,
      '00000000-0000-0000-0000-000000000000'::uuid)) stored;
create index if not exists special_commissions_org_date_idx
  on public.special_commissions(org_id, starts_on, ends_on);
drop index if exists public.special_commissions_scope_date_uidx;
create unique index special_commissions_scope_date_uidx
  on public.special_commissions(
    org_id, branch_key, starts_on, ends_on);
alter table public.special_commissions enable row level security;
revoke all on public.special_commissions from public, anon, authenticated;

create or replace function public.can_manage_special_commission(p_org uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select coalesce((
    select m.role in ('manager','assistant_manager','accountant')
      or public.has_financial_permission(p_org, m.user_id)
    from public.memberships m
    where m.org_id = p_org and m.user_id = auth.uid() and m.active
    limit 1), false)
  and not public.is_owner();
$$;
revoke all on function public.can_manage_special_commission(uuid)
  from public;
grant execute on function public.can_manage_special_commission(uuid)
  to authenticated;

create or replace function public.special_commission_percent(
  p_org uuid, p_branch uuid, p_date date)
returns numeric
language sql stable security definer set search_path = public
as $$
  select s.percent
  from public.special_commissions s
  where s.org_id = p_org
    and p_date between s.starts_on and s.ends_on
    and (s.branch_id is null or s.branch_id = p_branch)
  order by (s.branch_id is not null) desc,
    s.updated_at desc, s.created_at desc
  limit 1;
$$;
revoke all on function
  public.special_commission_percent(uuid,uuid,date) from public;
grant execute on function
  public.special_commission_percent(uuid,uuid,date) to authenticated;

create or replace function public.effective_sale_commission_cap(
  p_org uuid, p_user uuid, p_branch uuid, p_date date)
returns numeric
language sql stable security definer set search_path = public
as $$
  select coalesce(
    public.special_commission_percent(p_org, p_branch, p_date),
    public.sale_commission_cap(p_org, p_user));
$$;
revoke all on function
  public.effective_sale_commission_cap(uuid,uuid,uuid,date) from public;
grant execute on function
  public.effective_sale_commission_cap(uuid,uuid,uuid,date)
  to authenticated;

create or replace function public.list_special_commissions(p_org uuid)
returns setof public.special_commissions
language sql stable security definer set search_path = public
as $$
  select s.*
  from public.special_commissions s
  where s.org_id = p_org and public.is_member(p_org)
  order by s.starts_on desc, s.ends_on desc, s.updated_at desc;
$$;
revoke all on function public.list_special_commissions(uuid) from public;
grant execute on function public.list_special_commissions(uuid)
  to authenticated;

create or replace function public.save_special_commission(
  p_id uuid, p_org uuid, p_branch uuid,
  p_starts_on date, p_ends_on date, p_percent numeric)
returns public.special_commissions
language plpgsql security definer set search_path = public
as $$
declare row_out public.special_commissions;
begin
  if not public.can_manage_special_commission(p_org) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if p_starts_on is null or p_ends_on is null
     or p_ends_on < p_starts_on
     or p_percent is null or p_percent < 0 or p_percent > 100
     or (p_branch is not null and not exists (
       select 1 from public.branches b
       where b.id = p_branch and b.org_id = p_org)) then
    raise exception 'invalid_special_commission'
      using errcode = '22023';
  end if;
  if p_id is not null then
    update public.special_commissions
       set branch_id = p_branch, starts_on = p_starts_on,
           ends_on = p_ends_on, percent = p_percent,
           updated_at = now()
     where id = p_id and org_id = p_org
     returning * into row_out;
    if not found then
      raise exception 'not_found' using errcode = 'P0002';
    end if;
    return row_out;
  end if;
  insert into public.special_commissions(
    org_id, branch_id, starts_on, ends_on, percent, created_by)
  values (p_org, p_branch, p_starts_on, p_ends_on, p_percent, auth.uid())
  on conflict (org_id, branch_key, starts_on, ends_on)
  do update set percent = excluded.percent, updated_at = now()
  returning * into row_out;
  return row_out;
end;
$$;
revoke all on function public.save_special_commission(
  uuid,uuid,uuid,date,date,numeric) from public;
grant execute on function public.save_special_commission(
  uuid,uuid,uuid,date,date,numeric) to authenticated;

create or replace function public.delete_special_commission(p_id uuid)
returns boolean
language plpgsql security definer set search_path = public
as $$
declare v_org uuid;
begin
  select org_id into v_org
  from public.special_commissions where id = p_id;
  if v_org is null then return false; end if;
  if not public.can_manage_special_commission(v_org) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  delete from public.special_commissions where id = p_id;
  return true;
end;
$$;
revoke all on function public.delete_special_commission(uuid) from public;
grant execute on function public.delete_special_commission(uuid)
  to authenticated;

-- Server cap: matching special percent replaces the person's base cap.
-- An update that keeps the same percent, date, branch, org and user
-- keeps the stored percent even if the rule changed since the sale
-- was entered (static snapshot, never rewritten by a rule change).
create or replace function public.guard_sale_commission_cap()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare v_cap numeric;
begin
  if new.type <> 'sale' or new.org_id is null then
    return new;
  end if;
  v_cap := public.effective_sale_commission_cap(
    new.org_id, new.user_id, new.branch_id, new.record_date);
  if new.commission_pct is null then
    new.commission_pct := v_cap;
    return new;
  end if;
  if tg_op = 'UPDATE'
     and new.commission_pct is not distinct from old.commission_pct
     and new.record_date is not distinct from old.record_date
     and new.branch_id is not distinct from old.branch_id
     and new.org_id is not distinct from old.org_id
     and new.user_id is not distinct from old.user_id then
    return new;
  end if;
  if new.commission_pct < 0 or new.commission_pct > v_cap then
    raise exception 'commission_above_cap' using errcode = '42501';
  end if;
  return new;
end;
$$;
drop trigger if exists guard_sale_commission_cap on public.records;
create trigger guard_sale_commission_cap
before insert or update on public.records
for each row execute function public.guard_sale_commission_cap();

create or replace function public.save_report_sale(
  p_id uuid, p_membership uuid, p_branch uuid, p_date date,
  p_invoice text, p_amount numeric, p_cash boolean,
  p_commission_pct numeric)
returns public.records
language plpgsql security definer set search_path = public
as $$
declare
  target public.memberships;
  old_row public.records;
  row_out public.records;
  v_cap numeric;
begin
  if not public.can_report_manage_member(p_membership) then
    raise exception 'not_allowed';
  end if;
  select * into target from public.memberships where id = p_membership;
  v_cap := public.effective_sale_commission_cap(
    target.org_id, target.user_id, p_branch, p_date);
  if p_date is null or p_amount is null or p_amount <= 0
     or p_cash is null or p_commission_pct is null
     or p_commission_pct < 0 or p_commission_pct > v_cap
     or length(coalesce(p_invoice,'')) > 100
     or not public.report_sale_branch_ok(p_membership, p_branch) then
    raise exception 'invalid_sale';
  end if;
  if exists (
    select 1 from public.closed_months c
    where c.org_id = target.org_id
      and c.month = to_char(p_date,'YYYY-MM'))
     and public.my_role(target.org_id)
       not in ('manager','sales_manager') then
    raise exception 'month_closed';
  end if;
  perform set_config('app.own_sale','1',true);
  if p_id is null then
    insert into public.records(
      client_id, org_id, user_id, branch_id, type, record_date,
      invoice, amount, cash, commission_pct)
    values (
      'sale:' || gen_random_uuid()::text,
      target.org_id, target.user_id, p_branch, 'sale', p_date,
      nullif(trim(coalesce(p_invoice,'')),''), p_amount, p_cash,
      p_commission_pct)
    returning * into row_out;
    return row_out;
  end if;
  select * into old_row from public.records
   where id = p_id and type = 'sale';
  if not found or old_row.org_id <> target.org_id
     or old_row.user_id <> target.user_id then
    raise exception 'not_found';
  end if;
  if exists (
    select 1 from public.closed_months c
    where c.org_id = target.org_id
      and c.month = to_char(old_row.record_date,'YYYY-MM'))
     and public.my_role(target.org_id)
       not in ('manager','sales_manager') then
    raise exception 'month_closed';
  end if;
  update public.records
     set branch_id = p_branch, record_date = p_date,
         invoice = nullif(trim(coalesce(p_invoice,'')),''),
         amount = p_amount, cash = p_cash,
         commission_pct = p_commission_pct
   where id = p_id and type = 'sale'
   returning * into row_out;
  return row_out;
end;
$$;
revoke all on function public.save_report_sale(
  uuid,uuid,uuid,date,text,numeric,boolean,numeric) from public;
grant execute on function public.save_report_sale(
  uuid,uuid,uuid,date,text,numeric,boolean,numeric) to authenticated;

create or replace function public.save_report_sale(
  p_id uuid, p_membership uuid, p_branch uuid, p_date date,
  p_invoice text, p_amount numeric, p_cash boolean)
returns public.records
language sql security definer set search_path = public
as $$
  select public.save_report_sale(
    p_id, p_membership, p_branch, p_date, p_invoice, p_amount, p_cash,
    public.effective_sale_commission_cap(
      (select org_id from public.memberships where id = p_membership),
      (select user_id from public.memberships where id = p_membership),
      p_branch, p_date));
$$;
revoke all on function public.save_report_sale(
  uuid,uuid,uuid,date,text,numeric,boolean) from public;
grant execute on function public.save_report_sale(
  uuid,uuid,uuid,date,text,numeric,boolean) to authenticated;

notify pgrst, 'reload schema';
commit;
