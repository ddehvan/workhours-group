-- Work Hours Group — Supabase schema + Row Level Security (ready to run in SQL editor)
-- Organization isolation is enforced in the database, not only in the UI.
-- Personal app v4.7 is separate; nothing here touches it.

create extension if not exists pgcrypto;
create extension if not exists citext;

-- Immutable internal user id; one account, several verified emails.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  first_name text not null default '',
  last_name text not null default '',
  phone text not null default '',
  gender text not null default '' check (gender in ('', 'female', 'male', 'prefer_not_to_say')),
  platform_owner boolean not null default false,  -- Davoud only
  language text not null default 'en',
  created_at timestamptz not null default now()
);
create table if not exists public.user_emails (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  email citext not null unique,
  verified_at timestamptz,
  is_primary boolean not null default false
);

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  currency text not null default 'CAD',
  timezone text not null default 'America/Toronto',
  manager_id uuid references public.profiles(id) on delete set null,
  payroll_rules jsonb not null default '{}',  -- flexible payroll engine rules per org
  created_by uuid references public.profiles(id) on delete set null,  -- platform owner only (policy below)
  created_at timestamptz not null default now()
);
create table if not exists public.branches (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  kind text not null check (char_length(btrim(kind)) between 1 and 60), -- 'branch' (store), 'storage' (warehouse), or a manager-defined custom type name
  address text,
  lat double precision, lng double precision,
  radius_m int not null default 300
);
create table if not exists public.memberships (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('manager','sales_manager','accountant','store_manager','supervisor','assistant_manager','employee')),
  employee_code text,
  scope text not null default 'self' check (scope in ('self','branch','reports','all')),
  supervisor_id uuid references public.profiles(id) on delete set null,
  perms jsonb,  -- null = role defaults; else explicit category list
  payroll_rules jsonb,  -- per-person overrides: cashPayPercent, commissionBase, overtime, rounding...
  photo_policy text not null default 'optional' check (photo_policy in ('required','optional','off')),
  location_policy text not null default 'optional' check (location_policy in ('required','optional','off')),
  remote_punch boolean not null default false,
  edit_unlocked boolean not null default false,
  delete_unlocked boolean not null default false,
  active boolean not null default true,
  unique (org_id, user_id)
);
create table if not exists public.membership_branches (
  membership_id uuid references public.memberships(id) on delete cascade,
  branch_id uuid references public.branches(id) on delete cascade,
  primary key (membership_id, branch_id)
);
create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  email citext not null,
  role text not null default 'employee',
  branch_id uuid references public.branches(id) on delete set null,
  status text not null default 'pending' check (status in ('pending','accepted','cancelled','expired')),
  expires_at timestamptz not null default now() + interval '7 days',
  invited_by uuid references public.profiles(id) on delete set null
);
create table if not exists public.rates (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  hourly numeric not null default 0,
  commission_pct numeric not null default 0,
  effective_from date not null,
  changed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
-- org_id null = personal space (only the owner sees it).
create table if not exists public.records (
  id uuid primary key default gen_random_uuid(),
  client_id text unique,  -- offline idempotency key from phone
  org_id uuid references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  branch_id uuid references public.branches(id) on delete set null,
  type text not null check (type in ('shift','sale','deduction','addition')),
  record_date date not null,
  hours numeric, amount numeric, cash boolean, invoice text, title text,
  clock_in timestamptz, clock_out timestamptz,
  photo_path text, lat double precision, lng double precision,
  punched_at timestamptz, server_received_at timestamptz not null default now(),
  transferred_from text,
  created_at timestamptz not null default now()
);
create table if not exists public.closed_months (
  org_id uuid references public.organizations(id) on delete cascade,
  month text not null,  -- YYYY-MM
  closed_by uuid references public.profiles(id) on delete set null,
  primary key (org_id, month)
);
create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  org_id uuid, actor_id uuid, action text not null,
  old_value jsonb, new_value jsonb,
  created_at timestamptz not null default now()
);
create table if not exists public.transfers (
  id uuid primary key default gen_random_uuid(),
  source_user_id uuid not null, dest_org_id uuid not null,
  copied int not null, duplicates int not null,
  done_by uuid not null,  -- platform owner only
  created_at timestamptz not null default now()
);

-- Helpers
create or replace function public.is_owner() returns boolean language sql stable security definer set search_path = public as
$$ select coalesce((select platform_owner from public.profiles where id = auth.uid()), false) $$;
create or replace function public.my_role(p_org uuid) returns text language sql stable security definer set search_path = public as
$$ select role from public.memberships where org_id = p_org and user_id = auth.uid() and active $$;
create or replace function public.is_member(p_org uuid) returns boolean language sql stable security definer set search_path = public as
$$ select public.is_owner() or exists (select 1 from public.memberships
     where org_id = p_org and user_id = auth.uid() and active) $$;
create or replace function public.can_see_user(p_org uuid, p_user uuid) returns boolean language sql stable security definer set search_path = public as $$
  select public.is_owner() or p_user = auth.uid() or exists (
    select 1 from public.memberships me
    where me.org_id = p_org and me.user_id = auth.uid() and me.active and (
      me.scope = 'all'
      or (me.role in ('manager','sales_manager','accountant') and me.scope not in ('branch','reports'))
      or (me.scope = 'reports' and exists (select 1 from public.memberships t
            where t.org_id = p_org and t.user_id = p_user and t.supervisor_id = auth.uid()))
      or (me.scope = 'branch' and exists (
            select 1 from public.membership_branches mb1
            join public.memberships t on t.org_id = p_org and t.user_id = p_user
            join public.membership_branches mb2 on mb2.membership_id = t.id and mb2.branch_id = mb1.branch_id
            where mb1.membership_id = me.id))
    )) $$;

alter table public.profiles enable row level security;
alter table public.user_emails enable row level security;
alter table public.organizations enable row level security;
alter table public.branches enable row level security;
alter table public.memberships enable row level security;
alter table public.membership_branches enable row level security;
alter table public.invitations enable row level security;
alter table public.rates enable row level security;
alter table public.records enable row level security;
alter table public.closed_months enable row level security;
alter table public.audit_log enable row level security;
alter table public.transfers enable row level security;

drop policy if exists profiles_self on public.profiles;
drop policy if exists profiles_update_self on public.profiles;
drop policy if exists profiles_insert_self on public.profiles;
drop policy if exists emails_self on public.user_emails;
drop policy if exists orgs_member_read on public.organizations;
drop policy if exists orgs_owner_create on public.organizations;
drop policy if exists orgs_manager_update on public.organizations;
drop policy if exists branches_member on public.branches;
drop policy if exists branches_manager_write on public.branches;
drop policy if exists memberships_read on public.memberships;
drop policy if exists memberships_manager_write on public.memberships;
drop policy if exists mb_read on public.membership_branches;
drop policy if exists mb_write on public.membership_branches;
drop policy if exists invitations_manager on public.invitations;
drop policy if exists rates_read on public.rates;
drop policy if exists rates_write on public.rates;
drop policy if exists records_read on public.records;
drop policy if exists records_insert_own on public.records;
drop policy if exists records_update on public.records;
drop policy if exists records_delete on public.records;
drop policy if exists closed_read on public.closed_months;
drop policy if exists closed_manager on public.closed_months;
drop policy if exists audit_read on public.audit_log;
drop policy if exists transfers_owner on public.transfers;

create policy profiles_insert_self on public.profiles for insert with check (id = auth.uid());
create policy profiles_self on public.profiles for select using (id = auth.uid() or public.is_owner());
create policy profiles_update_self on public.profiles for update using (id = auth.uid());
create policy emails_self on public.user_emails for all using (user_id = auth.uid() or public.is_owner());
create policy orgs_member_read on public.organizations for select using (public.is_member(id));
create policy orgs_owner_create on public.organizations for insert with check (public.is_owner());
create policy orgs_manager_update on public.organizations for update
  using (public.is_owner() or public.my_role(id) = 'manager');
create policy branches_member on public.branches for select using (public.is_member(org_id));
create policy branches_manager_write on public.branches for all
  using (public.is_owner() or public.my_role(org_id) = 'manager');
create policy memberships_read on public.memberships for select
  using (public.is_member(org_id) and public.can_see_user(org_id, user_id));
create policy memberships_manager_write on public.memberships for all
  using (public.is_owner() or public.my_role(org_id) in ('manager','sales_manager','accountant'));
create policy mb_read on public.membership_branches for select using (exists (select 1 from public.memberships m where m.id = membership_id and public.is_member(m.org_id)));
create policy mb_write on public.membership_branches for all using (exists (select 1 from public.memberships m where m.id = membership_id and (public.is_owner() or public.my_role(m.org_id) in ('manager','sales_manager','accountant'))));
create policy invitations_manager on public.invitations for all
  using (public.is_owner() or public.my_role(org_id) = 'manager');
create policy rates_read on public.rates for select
  using (public.can_see_user(org_id, user_id));
create policy rates_write on public.rates for insert
  with check (user_id = auth.uid() or public.is_owner()
              or public.my_role(org_id) in ('manager','sales_manager','accountant'));
-- Records: personal space owner-only; org records by visibility scope.
create policy records_read on public.records for select using (
  (org_id is null and user_id = auth.uid())
  or (org_id is not null and public.can_see_user(org_id, user_id)));
create policy records_insert_own on public.records for insert
  with check (user_id = auth.uid() and (org_id is null or public.is_member(org_id)));
-- Edit: own + unlocked + month open; closed month: manager/sales manager only.
create policy records_update on public.records for update using (
  (org_id is null and user_id = auth.uid())
  or (org_id is not null and (
    (exists (select 1 from public.closed_months c where c.org_id = records.org_id
             and c.month = to_char(records.record_date,'YYYY-MM'))
     and public.my_role(org_id) in ('manager','sales_manager'))
    or (user_id = auth.uid()
        and not exists (select 1 from public.closed_months c where c.org_id = records.org_id
                        and c.month = to_char(records.record_date,'YYYY-MM'))
        and exists (select 1 from public.memberships m where m.org_id = records.org_id
                    and m.user_id = auth.uid() and m.edit_unlocked)))));
create policy records_delete on public.records for delete using (
  (org_id is null and user_id = auth.uid())
  or (org_id is not null and (
    (exists (select 1 from public.closed_months c where c.org_id = records.org_id
             and c.month = to_char(records.record_date,'YYYY-MM'))
     and public.my_role(org_id) in ('manager','sales_manager'))
    or (user_id = auth.uid()
        and not exists (select 1 from public.closed_months c where c.org_id = records.org_id
                        and c.month = to_char(records.record_date,'YYYY-MM'))
        and exists (select 1 from public.memberships m where m.org_id = records.org_id
                    and m.user_id = auth.uid() and m.delete_unlocked)))));
create policy closed_read on public.closed_months for select using (public.is_member(org_id));
create policy closed_manager on public.closed_months for all
  using (public.is_owner() or public.my_role(org_id) in ('manager','sales_manager'));
create policy audit_read on public.audit_log for select
  using (public.is_owner() or (org_id is not null and public.my_role(org_id) in ('manager','sales_manager','accountant')));
create policy transfers_owner on public.transfers for all using (public.is_owner());

-- API access for signed-in users (RLS above still decides every row).
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Private photo bucket. Path: {org_id}/{user_id}/{record_id}.jpg
insert into storage.buckets (id, name, public) values ('clock-photos','clock-photos',false)
  on conflict (id) do nothing;
drop policy if exists clock_photos_read on storage.objects;
drop policy if exists clock_photos_write on storage.objects;
create policy clock_photos_read on storage.objects for select to authenticated using (
  bucket_id = 'clock-photos' and (
    public.is_owner()
    or (storage.foldername(name))[2] = auth.uid()::text
    or public.can_see_user(((storage.foldername(name))[1])::uuid, ((storage.foldername(name))[2])::uuid)));
create policy clock_photos_write on storage.objects for insert to authenticated with check (
  bucket_id = 'clock-photos' and (storage.foldername(name))[2] = auth.uid()::text);

-- AFTER Davoud signs up once in the app, run this ONE line with his email
-- to make him platform owner (only he can create organizations / transfer):
-- update public.profiles set platform_owner = true
--   where id = (select id from auth.users where email = 'YOUR-EMAIL-HERE');

-- Payroll one-time update: branch address + invitation acceptance + manager transfer.
-- Run once in Supabase SQL Editor. Safe to run again.
alter table public.branches add column if not exists address text;

create or replace function public.my_pending_invitations()
returns table(id uuid, org_id uuid, org_name text, email citext, role text, branch_id uuid, expires_at timestamptz)
language sql stable security definer set search_path = public as $$
  select i.id, i.org_id, o.name, i.email, i.role, i.branch_id, i.expires_at
  from public.invitations i join public.organizations o on o.id = i.org_id
  where i.status = 'pending' and i.expires_at > now()
    and lower(i.email::text) = lower(coalesce(auth.jwt() ->> 'email',''))
  order by i.expires_at;
$$;

create or replace function public.accept_invitation(p_invitation uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare inv public.invitations%rowtype; mid uuid; my_email text;
begin
  my_email := lower(coalesce(auth.jwt() ->> 'email',''));
  select * into inv from public.invitations where id = p_invitation for update;
  if not found or inv.status <> 'pending' or inv.expires_at <= now()
     or lower(inv.email::text) <> my_email then
    raise exception 'Invitation is not available for this account';
  end if;
  insert into public.profiles(id, display_name) values (auth.uid(), '')
    on conflict (id) do nothing;
  -- Only one manager: a manager invitation transfers the role.
  if inv.role = 'manager' then
    update public.memberships set role = 'assistant_manager', scope = 'all'
      where org_id = inv.org_id and role = 'manager' and user_id <> auth.uid();
    update public.organizations set manager_id = auth.uid() where id = inv.org_id;
  end if;
  insert into public.memberships(org_id, user_id, role, scope, active)
    values (inv.org_id, auth.uid(), inv.role,
      case when inv.role in ('manager','sales_manager','accountant') then 'all'
           when inv.branch_id is not null then 'branch' else 'self' end, true)
    on conflict (org_id, user_id) do update
      set role = excluded.role, scope = excluded.scope, active = true
    returning id into mid;
  if inv.branch_id is not null then
    insert into public.membership_branches(membership_id, branch_id)
      values (mid, inv.branch_id) on conflict do nothing;
  end if;
  update public.invitations set status = 'accepted' where id = inv.id;
  return inv.org_id;
end $$;

create or replace function public.transfer_manager(p_org uuid, p_new_manager uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not (public.is_owner() or public.my_role(p_org) = 'manager') then
    raise exception 'Only the platform owner or current manager can transfer manager';
  end if;
  if not exists (select 1 from public.memberships
                 where org_id = p_org and user_id = p_new_manager and active) then
    raise exception 'New manager is not an active member';
  end if;
  update public.memberships set role = 'assistant_manager', scope = 'all'
    where org_id = p_org and role = 'manager' and user_id <> p_new_manager;
  update public.memberships set role = 'manager', scope = 'all'
    where org_id = p_org and user_id = p_new_manager;
  update public.organizations set manager_id = p_new_manager where id = p_org;
end $$;

grant execute on function public.my_pending_invitations() to authenticated;
grant execute on function public.accept_invitation(uuid) to authenticated;
grant execute on function public.transfer_manager(uuid, uuid) to authenticated;
begin;
alter table public.organizations
add column if not exists blocked boolean not null default false;
alter table public.organizations
add column if not exists blocked_at timestamptz;
alter table public.organizations
add column if not exists blocked_by uuid references public.profiles(id) on delete set null;
create or replace function public.is_org_blocked(p_org uuid)
returns boolean
as $$
select coalesce((
select blocked
from public.organizations
where id = p_org
), false)
$$
language sql
stable
security definer
set search_path = public;
create or replace function public.is_member(p_org uuid)
returns boolean
as $$
select public.is_owner()
or (
not public.is_org_blocked(p_org)
and exists (
select 1
from public.memberships
where org_id = p_org
and user_id = auth.uid()
and active
)
)
$$
language sql
stable
security definer
set search_path = public;
create or replace function public.can_see_user(p_org uuid, p_user uuid)
returns boolean
as $$
select public.is_owner()
or (
not public.is_org_blocked(p_org)
and (
p_user = auth.uid()
or exists (
select 1
from public.memberships me
where me.org_id = p_org
and me.user_id = auth.uid()
and me.active
and (
me.scope = 'all'
or (
me.role in ('manager', 'sales_manager', 'accountant')
and me.scope not in ('branch', 'reports')
)
or (
me.scope = 'reports'
and exists (
select 1
from public.memberships t
where t.org_id = p_org
and t.user_id = p_user
and t.supervisor_id = auth.uid()
)
)
or (
me.scope = 'branch'
and exists (
select 1
from public.membership_branches mb1
join public.memberships t
on t.org_id = p_org
and t.user_id = p_user
join public.membership_branches mb2
on mb2.membership_id = t.id
and mb2.branch_id = mb1.branch_id
where mb1.membership_id = me.id
)
)
)
)
)
)
$$
language sql
stable
security definer
set search_path = public;
create or replace function public.guard_organization_block()
returns trigger
as $$
begin
if tg_op = 'INSERT' then
if coalesce(new.blocked, false)
and not public.is_owner() then
raise exception 'Only platform owner can block organizations';
end if;
elsif new.blocked is distinct from old.blocked
and not public.is_owner() then
raise exception 'Only platform owner can block organizations';
end if;
return new;
end;
$$
language plpgsql
security definer
set search_path = public;
drop trigger if exists guard_organization_block
on public.organizations;
create trigger guard_organization_block
before insert or update of blocked
on public.organizations
for each row
execute function public.guard_organization_block();
create or replace function public.set_organization_blocked(
p_org uuid,
p_blocked boolean
)
returns setof public.organizations
as $$
begin
if not public.is_owner() then
raise exception 'Only platform owner can block organizations';
end if;
return query
update public.organizations
set blocked = p_blocked,
blocked_at = case when p_blocked then now() else null end,
blocked_by = case when p_blocked then auth.uid() else null end
where id = p_org
returning *;
if not found then
raise exception 'Organization not found';
end if;
end;
$$
language plpgsql
security definer
set search_path = public;
drop policy if exists orgs_member_read on public.organizations;
drop policy if exists orgs_owner_create on public.organizations;
drop policy if exists orgs_manager_update on public.organizations;
create policy orgs_member_read
on public.organizations
for select
using (
public.is_owner()
or exists (
select 1
from public.memberships
where org_id = organizations.id
and user_id = auth.uid()
and active
)
);
create policy orgs_owner_create
on public.organizations
for insert
with check (
public.is_owner()
and coalesce(blocked, false) = false
);
create policy orgs_manager_update
on public.organizations
for update
using (
public.is_owner()
or (
not blocked
and public.my_role(id) = 'manager'
)
)
with check (
public.is_owner()
or (
not blocked
and public.my_role(id) = 'manager'
)
);
drop policy if exists branches_member on public.branches;
drop policy if exists branches_manager_write on public.branches;
drop policy if exists branches_insert on public.branches;
drop policy if exists branches_update on public.branches;
drop policy if exists branches_delete on public.branches;
create policy branches_member
on public.branches
for select
using (public.is_member(org_id));
create policy branches_insert
on public.branches
for insert
with check (
public.is_owner()
or (
kind = 'storage'
and public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
);
create policy branches_update
on public.branches
for update
using (
public.is_owner()
or (
kind = 'storage'
and public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
)
with check (
public.is_owner()
or (
kind = 'storage'
and public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
);
create policy branches_delete
on public.branches
for delete
using (
public.is_owner()
or (
kind = 'storage'
and public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
);
drop policy if exists memberships_manager_write on public.memberships;
create policy memberships_manager_write
on public.memberships
for all
using (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) in ('manager', 'sales_manager', 'accountant')
)
)
with check (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) in ('manager', 'sales_manager', 'accountant')
)
);
drop policy if exists mb_write on public.membership_branches;
create policy mb_write
on public.membership_branches
for all
using (
exists (
select 1
from public.memberships m
where m.id = membership_id
and (
public.is_owner()
or (
public.is_member(m.org_id)
and public.my_role(m.org_id) in ('manager', 'sales_manager', 'accountant')
)
)
)
)
with check (
exists (
select 1
from public.memberships m
where m.id = membership_id
and (
public.is_owner()
or (
public.is_member(m.org_id)
and public.my_role(m.org_id) in ('manager', 'sales_manager', 'accountant')
)
)
)
);
drop policy if exists invitations_manager on public.invitations;
create policy invitations_manager
on public.invitations
for all
using (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
)
with check (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
);
drop policy if exists rates_write on public.rates;
create policy rates_write
on public.rates
for insert
with check (
public.is_owner()
or (
public.is_member(org_id)
and (
user_id = auth.uid()
or public.my_role(org_id) in ('manager', 'sales_manager', 'accountant')
)
)
);
drop policy if exists closed_manager on public.closed_months;
create policy closed_manager
on public.closed_months
for all
using (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) in ('manager', 'sales_manager')
)
)
with check (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) in ('manager', 'sales_manager')
)
);
drop function if exists public.my_pending_invitations();
create function public.my_pending_invitations()
returns table (
id uuid,
org_id uuid,
org_name text,
email text,
role text,
branch_id uuid,
expires_at timestamptz
)
as $$
select
i.id,
i.org_id,
o.name,
i.email::text,
i.role,
i.branch_id,
i.expires_at
from public.invitations as i
join public.organizations as o
on o.id = i.org_id
where i.status = 'pending'
and coalesce(o.blocked, false) = false
and i.expires_at > now()
and lower(i.email::text) =
lower(coalesce(auth.jwt() ->> 'email', ''))
order by i.expires_at;
$$
language sql
stable
security definer
set search_path = public;
create or replace function public.accept_invitation(
p_invitation uuid
)
returns uuid
as $$
declare
inv public.invitations%rowtype;
mid uuid;
my_email text;
begin
my_email :=
lower(coalesce(auth.jwt() ->> 'email', ''));
select *
into inv
from public.invitations
where id = p_invitation
for update;
if not found
or inv.status <> 'pending'
or inv.expires_at <= now()
or public.is_org_blocked(inv.org_id)
or lower(inv.email::text) <> my_email then
raise exception 'Invitation unavailable';
end if;
insert into public.profiles
(id, display_name)
values (auth.uid(), '')
on conflict (id) do nothing;
if inv.role = 'manager' then
update public.memberships
set role = 'assistant_manager',
scope = 'all'
where org_id = inv.org_id
and role = 'manager'
and user_id <> auth.uid();
update public.organizations
set manager_id = auth.uid()
where id = inv.org_id;
end if;
insert into public.memberships
(org_id, user_id, role, scope, active)
values (
inv.org_id,
auth.uid(),
inv.role,
case
when inv.role in ('manager', 'sales_manager', 'accountant') then 'all'
when inv.branch_id is not null then 'branch'
else 'self'
end,
true
)
on conflict (org_id, user_id)
do update
set role = excluded.role,
scope = excluded.scope,
active = true
returning id into mid;
if inv.branch_id is not null then
insert into public.membership_branches
(membership_id, branch_id)
values (mid, inv.branch_id)
on conflict do nothing;
end if;
update public.invitations
set status = 'accepted'
where id = inv.id;
return inv.org_id;
end;
$$
language plpgsql
security definer
set search_path = public;
create or replace function public.transfer_manager(
p_org uuid,
p_new_manager uuid
)
returns void
as $$
begin
if not (
public.is_owner()
or (
not public.is_org_blocked(p_org)
and public.my_role(p_org) = 'manager'
)
) then
raise exception 'Manager transfer denied';
end if;
if not exists (
select 1
from public.memberships
where org_id = p_org
and user_id = p_new_manager
and active
) then
raise exception 'New manager not active';
end if;
update public.memberships
set role = 'assistant_manager',
scope = 'all'
where org_id = p_org
and role = 'manager'
and user_id <> p_new_manager;
update public.memberships
set role = 'manager',
scope = 'all'
where org_id = p_org
and user_id = p_new_manager;
update public.organizations
set manager_id = p_new_manager
where id = p_org;
end;
$$
language plpgsql
security definer
set search_path = public;
grant execute on function
public.set_organization_blocked(uuid, boolean)
to authenticated;
grant execute on function
public.my_pending_invitations()
to authenticated;
grant execute on function
public.accept_invitation(uuid)
to authenticated;
grant execute on function
public.transfer_manager(uuid, uuid)
to authenticated;
commit;
begin;
alter table public.organizations
add column if not exists blocked boolean not null default false;
alter table public.organizations
add column if not exists blocked_at timestamptz;
alter table public.organizations
add column if not exists blocked_by uuid references public.profiles(id) on delete set null;
create or replace function public.is_org_blocked(p_org uuid)
returns boolean
as $$
select coalesce((
select blocked
from public.organizations
where id = p_org
), false)
$$
language sql
stable
security definer
set search_path = public;
create or replace function public.is_member(p_org uuid)
returns boolean
as $$
select public.is_owner()
or (
not public.is_org_blocked(p_org)
and exists (
select 1
from public.memberships
where org_id = p_org
and user_id = auth.uid()
and active
)
)
$$
language sql
stable
security definer
set search_path = public;
create or replace function public.can_see_user(p_org uuid, p_user uuid)
returns boolean
as $$
select public.is_owner()
or (
not public.is_org_blocked(p_org)
and (
p_user = auth.uid()
or exists (
select 1
from public.memberships me
where me.org_id = p_org
and me.user_id = auth.uid()
and me.active
and (
me.scope = 'all'
or (
me.role in ('manager', 'sales_manager', 'accountant')
and me.scope not in ('branch', 'reports')
)
or (
me.scope = 'reports'
and exists (
select 1
from public.memberships t
where t.org_id = p_org
and t.user_id = p_user
and t.supervisor_id = auth.uid()
)
)
or (
me.scope = 'branch'
and exists (
select 1
from public.membership_branches mb1
join public.memberships t
on t.org_id = p_org
and t.user_id = p_user
join public.membership_branches mb2
on mb2.membership_id = t.id
and mb2.branch_id = mb1.branch_id
where mb1.membership_id = me.id
)
)
)
)
)
)
$$
language sql
stable
security definer
set search_path = public;
create or replace function public.guard_organization_block()
returns trigger
as $$
begin
if tg_op = 'INSERT' then
if coalesce(new.blocked, false)
and not public.is_owner() then
raise exception 'Only platform owner can block organizations';
end if;
elsif new.blocked is distinct from old.blocked
and not public.is_owner() then
raise exception 'Only platform owner can block organizations';
end if;
return new;
end;
$$
language plpgsql
security definer
set search_path = public;
drop trigger if exists guard_organization_block
on public.organizations;
create trigger guard_organization_block
before insert or update of blocked
on public.organizations
for each row
execute function public.guard_organization_block();
create or replace function public.set_organization_blocked(
p_org uuid,
p_blocked boolean
)
returns setof public.organizations
as $$
begin
if not public.is_owner() then
raise exception 'Only platform owner can block organizations';
end if;
return query
update public.organizations
set blocked = p_blocked,
blocked_at = case when p_blocked then now() else null end,
blocked_by = case when p_blocked then auth.uid() else null end
where id = p_org
returning *;
if not found then
raise exception 'Organization not found';
end if;
end;
$$
language plpgsql
security definer
set search_path = public;
drop policy if exists orgs_member_read on public.organizations;
drop policy if exists orgs_owner_create on public.organizations;
drop policy if exists orgs_manager_update on public.organizations;
create policy orgs_member_read
on public.organizations
for select
using (
public.is_owner()
or exists (
select 1
from public.memberships
where org_id = organizations.id
and user_id = auth.uid()
and active
)
);
create policy orgs_owner_create
on public.organizations
for insert
with check (
public.is_owner()
and coalesce(blocked, false) = false
);
create policy orgs_manager_update
on public.organizations
for update
using (
public.is_owner()
or (
not blocked
and public.my_role(id) = 'manager'
)
)
with check (
public.is_owner()
or (
not blocked
and public.my_role(id) = 'manager'
)
);
drop policy if exists branches_member on public.branches;
drop policy if exists branches_manager_write on public.branches;
drop policy if exists branches_insert on public.branches;
drop policy if exists branches_update on public.branches;
drop policy if exists branches_delete on public.branches;
create policy branches_member
on public.branches
for select
using (public.is_member(org_id));
create policy branches_insert
on public.branches
for insert
with check (
public.is_owner()
or (
kind = 'storage'
and public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
);
create policy branches_update
on public.branches
for update
using (
public.is_owner()
or (
kind = 'storage'
and public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
)
with check (
public.is_owner()
or (
kind = 'storage'
and public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
);
create policy branches_delete
on public.branches
for delete
using (
public.is_owner()
or (
kind = 'storage'
and public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
);
drop policy if exists memberships_manager_write on public.memberships;
create policy memberships_manager_write
on public.memberships
for all
using (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) in ('manager', 'sales_manager', 'accountant')
)
)
with check (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) in ('manager', 'sales_manager', 'accountant')
)
);
drop policy if exists mb_write on public.membership_branches;
create policy mb_write
on public.membership_branches
for all
using (
exists (
select 1
from public.memberships m
where m.id = membership_id
and (
public.is_owner()
or (
public.is_member(m.org_id)
and public.my_role(m.org_id) in ('manager', 'sales_manager', 'accountant')
)
)
)
)
with check (
exists (
select 1
from public.memberships m
where m.id = membership_id
and (
public.is_owner()
or (
public.is_member(m.org_id)
and public.my_role(m.org_id) in ('manager', 'sales_manager', 'accountant')
)
)
)
);
drop policy if exists invitations_manager on public.invitations;
create policy invitations_manager
on public.invitations
for all
using (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
)
with check (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
);
drop policy if exists rates_write on public.rates;
create policy rates_write
on public.rates
for insert
with check (
public.is_owner()
or (
public.is_member(org_id)
and (
user_id = auth.uid()
or public.my_role(org_id) in ('manager', 'sales_manager', 'accountant')
)
)
);
drop policy if exists closed_manager on public.closed_months;
create policy closed_manager
on public.closed_months
for all
using (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) in ('manager', 'sales_manager')
)
)
with check (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) in ('manager', 'sales_manager')
)
);
drop function if exists public.my_pending_invitations();
create function public.my_pending_invitations()
returns table (
id uuid,
org_id uuid,
org_name text,
email text,
role text,
branch_id uuid,
expires_at timestamptz
)
as $$
select
i.id,
i.org_id,
o.name,
i.email::text,
i.role,
i.branch_id,
i.expires_at
from public.invitations as i
join public.organizations as o
on o.id = i.org_id
where i.status = 'pending'
and coalesce(o.blocked, false) = false
and i.expires_at > now()
and lower(i.email::text) =
lower(coalesce(auth.jwt() ->> 'email', ''))
order by i.expires_at;
$$
language sql
stable
security definer
set search_path = public;
create or replace function public.accept_invitation(
p_invitation uuid
)
returns uuid
as $$
declare
inv public.invitations%rowtype;
mid uuid;
my_email text;
begin
my_email :=
lower(coalesce(auth.jwt() ->> 'email', ''));
select *
into inv
from public.invitations
where id = p_invitation
for update;
if not found
or inv.status <> 'pending'
or inv.expires_at <= now()
or public.is_org_blocked(inv.org_id)
or lower(inv.email::text) <> my_email then
raise exception 'Invitation unavailable';
end if;
insert into public.profiles
(id, display_name)
values (auth.uid(), '')
on conflict (id) do nothing;
if inv.role = 'manager' then
update public.memberships
set role = 'assistant_manager',
scope = 'all'
where org_id = inv.org_id
and role = 'manager'
and user_id <> auth.uid();
update public.organizations
set manager_id = auth.uid()
where id = inv.org_id;
end if;
insert into public.memberships
(org_id, user_id, role, scope, active)
values (
inv.org_id,
auth.uid(),
inv.role,
case
when inv.role in ('manager', 'sales_manager', 'accountant') then 'all'
when inv.branch_id is not null then 'branch'
else 'self'
end,
true
)
on conflict (org_id, user_id)
do update
set role = excluded.role,
scope = excluded.scope,
active = true
returning id into mid;
if inv.branch_id is not null then
insert into public.membership_branches
(membership_id, branch_id)
values (mid, inv.branch_id)
on conflict do nothing;
end if;
update public.invitations
set status = 'accepted'
where id = inv.id;
return inv.org_id;
end;
$$
language plpgsql
security definer
set search_path = public;
create or replace function public.transfer_manager(
p_org uuid,
p_new_manager uuid
)
returns void
as $$
begin
if not (
public.is_owner()
or (
not public.is_org_blocked(p_org)
and public.my_role(p_org) = 'manager'
)
) then
raise exception 'Manager transfer denied';
end if;
if not exists (
select 1
from public.memberships
where org_id = p_org
and user_id = p_new_manager
and active
) then
raise exception 'New manager not active';
end if;
update public.memberships
set role = 'assistant_manager',
scope = 'all'
where org_id = p_org
and role = 'manager'
and user_id <> p_new_manager;
update public.memberships
set role = 'manager',
scope = 'all'
where org_id = p_org
and user_id = p_new_manager;
update public.organizations
set manager_id = p_new_manager
where id = p_org;
end;
$$
language plpgsql
security definer
set search_path = public;
grant execute on function
public.set_organization_blocked(uuid, boolean)
to authenticated;
grant execute on function
public.my_pending_invitations()
to authenticated;
grant execute on function
public.accept_invitation(uuid)
to authenticated;
grant execute on function
public.transfer_manager(uuid, uuid)
to authenticated;
commit;
begin;
drop policy if exists orgs_manager_update on public.organizations;
create policy orgs_manager_update
on public.organizations
for update
using (public.is_owner())
with check (public.is_owner());
drop policy if exists invitations_manager on public.invitations;
create policy invitations_manager
on public.invitations
for all
using (public.is_owner())
with check (public.is_owner());
create or replace function public.delete_organization(p_org uuid)
returns void
as $$
begin
if not public.is_owner() then
raise exception 'Only platform owner can delete organizations';
end if;
delete from public.organizations
where id = p_org;
if not found then
raise exception 'Organization not found';
end if;
end;
$$
language plpgsql
security definer
set search_path = public;
grant execute on function
public.delete_organization(uuid)
to authenticated;
commit;
begin;
alter table public.organizations
add column if not exists blocked boolean not null default false;
alter table public.organizations
add column if not exists blocked_at timestamptz;
alter table public.organizations
add column if not exists blocked_by uuid references public.profiles(id) on delete set null;
create or replace function public.is_org_blocked(p_org uuid)
returns boolean
as $$
select coalesce((
select blocked
from public.organizations
where id = p_org
), false)
$$
language sql
stable
security definer
set search_path = public;
create or replace function public.is_member(p_org uuid)
returns boolean
as $$
select public.is_owner()
or (
not public.is_org_blocked(p_org)
and exists (
select 1
from public.memberships
where org_id = p_org
and user_id = auth.uid()
and active
)
)
$$
language sql
stable
security definer
set search_path = public;
create or replace function public.can_see_user(p_org uuid, p_user uuid)
returns boolean
as $$
select public.is_owner()
or (
not public.is_org_blocked(p_org)
and (
p_user = auth.uid()
or exists (
select 1
from public.memberships me
where me.org_id = p_org
and me.user_id = auth.uid()
and me.active
and (
me.scope = 'all'
or (
me.role in ('manager', 'sales_manager', 'accountant')
and me.scope not in ('branch', 'reports')
)
or (
me.scope = 'reports'
and exists (
select 1
from public.memberships t
where t.org_id = p_org
and t.user_id = p_user
and t.supervisor_id = auth.uid()
)
)
or (
me.scope = 'branch'
and exists (
select 1
from public.membership_branches mb1
join public.memberships t
on t.org_id = p_org
and t.user_id = p_user
join public.membership_branches mb2
on mb2.membership_id = t.id
and mb2.branch_id = mb1.branch_id
where mb1.membership_id = me.id
)
)
)
)
)
)
$$
language sql
stable
security definer
set search_path = public;
create or replace function public.guard_organization_block()
returns trigger
as $$
begin
if tg_op = 'INSERT' then
if coalesce(new.blocked, false)
and not public.is_owner() then
raise exception 'Only platform owner can block organizations';
end if;
elsif new.blocked is distinct from old.blocked
and not public.is_owner() then
raise exception 'Only platform owner can block organizations';
end if;
return new;
end;
$$
language plpgsql
security definer
set search_path = public;
drop trigger if exists guard_organization_block
on public.organizations;
create trigger guard_organization_block
before insert or update of blocked
on public.organizations
for each row
execute function public.guard_organization_block();
create or replace function public.set_organization_blocked(
p_org uuid,
p_blocked boolean
)
returns setof public.organizations
as $$
begin
if not public.is_owner() then
raise exception 'Only platform owner can block organizations';
end if;
return query
update public.organizations
set blocked = p_blocked,
blocked_at = case when p_blocked then now() else null end,
blocked_by = case when p_blocked then auth.uid() else null end
where id = p_org
returning *;
if not found then
raise exception 'Organization not found';
end if;
end;
$$
language plpgsql
security definer
set search_path = public;
drop policy if exists orgs_member_read on public.organizations;
drop policy if exists orgs_owner_create on public.organizations;
drop policy if exists orgs_manager_update on public.organizations;
create policy orgs_member_read
on public.organizations
for select
using (
public.is_owner()
or exists (
select 1
from public.memberships
where org_id = organizations.id
and user_id = auth.uid()
and active
)
);
create policy orgs_owner_create
on public.organizations
for insert
with check (
public.is_owner()
and coalesce(blocked, false) = false
);
create policy orgs_manager_update
on public.organizations
for update
using (
public.is_owner()
or (
not blocked
and public.my_role(id) = 'manager'
)
)
with check (
public.is_owner()
or (
not blocked
and public.my_role(id) = 'manager'
)
);
drop policy if exists branches_member on public.branches;
drop policy if exists branches_manager_write on public.branches;
drop policy if exists branches_insert on public.branches;
drop policy if exists branches_update on public.branches;
drop policy if exists branches_delete on public.branches;
create policy branches_member
on public.branches
for select
using (public.is_member(org_id));
create policy branches_insert
on public.branches
for insert
with check (
public.is_owner()
or (
kind = 'storage'
and public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
);
create policy branches_update
on public.branches
for update
using (
public.is_owner()
or (
kind = 'storage'
and public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
)
with check (
public.is_owner()
or (
kind = 'storage'
and public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
);
create policy branches_delete
on public.branches
for delete
using (
public.is_owner()
or (
kind = 'storage'
and public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
);
drop policy if exists memberships_manager_write on public.memberships;
create policy memberships_manager_write
on public.memberships
for all
using (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) in ('manager', 'sales_manager', 'accountant')
)
)
with check (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) in ('manager', 'sales_manager', 'accountant')
)
);
drop policy if exists mb_write on public.membership_branches;
create policy mb_write
on public.membership_branches
for all
using (
exists (
select 1
from public.memberships m
where m.id = membership_id
and (
public.is_owner()
or (
public.is_member(m.org_id)
and public.my_role(m.org_id) in ('manager', 'sales_manager', 'accountant')
)
)
)
)
with check (
exists (
select 1
from public.memberships m
where m.id = membership_id
and (
public.is_owner()
or (
public.is_member(m.org_id)
and public.my_role(m.org_id) in ('manager', 'sales_manager', 'accountant')
)
)
)
);
drop policy if exists invitations_manager on public.invitations;
create policy invitations_manager
on public.invitations
for all
using (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
)
with check (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
);
drop policy if exists rates_write on public.rates;
create policy rates_write
on public.rates
for insert
with check (
public.is_owner()
or (
public.is_member(org_id)
and (
user_id = auth.uid()
or public.my_role(org_id) in ('manager', 'sales_manager', 'accountant')
)
)
);
drop policy if exists closed_manager on public.closed_months;
create policy closed_manager
on public.closed_months
for all
using (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) in ('manager', 'sales_manager')
)
)
with check (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) in ('manager', 'sales_manager')
)
);
drop function if exists public.my_pending_invitations();
create function public.my_pending_invitations()
returns table (
id uuid,
org_id uuid,
org_name text,
email text,
role text,
branch_id uuid,
expires_at timestamptz
)
as $$
select
i.id,
i.org_id,
o.name,
i.email::text,
i.role,
i.branch_id,
i.expires_at
from public.invitations as i
join public.organizations as o
on o.id = i.org_id
where i.status = 'pending'
and coalesce(o.blocked, false) = false
and i.expires_at > now()
and lower(i.email::text) =
lower(coalesce(auth.jwt() ->> 'email', ''))
order by i.expires_at;
$$
language sql
stable
security definer
set search_path = public;
create or replace function public.accept_invitation(
p_invitation uuid
)
returns uuid
as $$
declare
inv public.invitations%rowtype;
mid uuid;
my_email text;
begin
my_email :=
lower(coalesce(auth.jwt() ->> 'email', ''));
select *
into inv
from public.invitations
where id = p_invitation
for update;
if not found
or inv.status <> 'pending'
or inv.expires_at <= now()
or public.is_org_blocked(inv.org_id)
or lower(inv.email::text) <> my_email then
raise exception 'Invitation unavailable';
end if;
insert into public.profiles
(id, display_name)
values (auth.uid(), '')
on conflict (id) do nothing;
if inv.role = 'manager' then
update public.memberships
set role = 'assistant_manager',
scope = 'all'
where org_id = inv.org_id
and role = 'manager'
and user_id <> auth.uid();
update public.organizations
set manager_id = auth.uid()
where id = inv.org_id;
end if;
insert into public.memberships
(org_id, user_id, role, scope, active)
values (
inv.org_id,
auth.uid(),
inv.role,
case
when inv.role in ('manager', 'sales_manager', 'accountant') then 'all'
when inv.branch_id is not null then 'branch'
else 'self'
end,
true
)
on conflict (org_id, user_id)
do update
set role = excluded.role,
scope = excluded.scope,
active = true
returning id into mid;
if inv.branch_id is not null then
insert into public.membership_branches
(membership_id, branch_id)
values (mid, inv.branch_id)
on conflict do nothing;
end if;
update public.invitations
set status = 'accepted'
where id = inv.id;
return inv.org_id;
end;
$$
language plpgsql
security definer
set search_path = public;
create or replace function public.transfer_manager(
p_org uuid,
p_new_manager uuid
)
returns void
as $$
begin
if not (
public.is_owner()
or (
not public.is_org_blocked(p_org)
and public.my_role(p_org) = 'manager'
)
) then
raise exception 'Manager transfer denied';
end if;
if not exists (
select 1
from public.memberships
where org_id = p_org
and user_id = p_new_manager
and active
) then
raise exception 'New manager not active';
end if;
update public.memberships
set role = 'assistant_manager',
scope = 'all'
where org_id = p_org
and role = 'manager'
and user_id <> p_new_manager;
update public.memberships
set role = 'manager',
scope = 'all'
where org_id = p_org
and user_id = p_new_manager;
update public.organizations
set manager_id = p_new_manager
where id = p_org;
end;
$$
language plpgsql
security definer
set search_path = public;
grant execute on function
public.set_organization_blocked(uuid, boolean)
to authenticated;
grant execute on function
public.my_pending_invitations()
to authenticated;
grant execute on function
public.accept_invitation(uuid)
to authenticated;
grant execute on function
public.transfer_manager(uuid, uuid)
to authenticated;
commit;
begin;
drop policy if exists orgs_manager_update on public.organizations;
create policy orgs_manager_update
on public.organizations
for update
using (public.is_owner())
with check (public.is_owner());
drop policy if exists invitations_manager on public.invitations;
create policy invitations_manager
on public.invitations
for all
using (public.is_owner())
with check (public.is_owner());
create or replace function public.delete_organization(p_org uuid)
returns void
as $$
begin
if not public.is_owner() then
raise exception 'Only platform owner can delete organizations';
end if;
delete from public.organizations
where id = p_org;
if not found then
raise exception 'Organization not found';
end if;
end;
$$
language plpgsql
security definer
set search_path = public;
grant execute on function
public.delete_organization(uuid)
to authenticated;
commit;
begin;
drop policy if exists branches_insert on public.branches;
drop policy if exists branches_update on public.branches;
drop policy if exists branches_delete on public.branches;
create policy branches_insert
on public.branches
for insert
with check (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
);
create policy branches_update
on public.branches
for update
using (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
)
with check (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
);
create policy branches_delete
on public.branches
for delete
using (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
);
drop policy if exists invitations_manager on public.invitations;
create policy invitations_manager
on public.invitations
for all
using (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) = 'manager'
and role <> 'manager'
)
)
with check (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) = 'manager'
and role <> 'manager'
)
);
commit;
begin;
alter table public.organizations
add column if not exists blocked boolean not null default false;
alter table public.organizations
add column if not exists blocked_at timestamptz;
alter table public.organizations
add column if not exists blocked_by uuid references public.profiles(id) on delete set null;
create or replace function public.is_org_blocked(p_org uuid)
returns boolean
as $$
select coalesce((
select blocked
from public.organizations
where id = p_org
), false)
$$
language sql
stable
security definer
set search_path = public;
create or replace function public.is_member(p_org uuid)
returns boolean
as $$
select public.is_owner()
or (
not public.is_org_blocked(p_org)
and exists (
select 1
from public.memberships
where org_id = p_org
and user_id = auth.uid()
and active
)
)
$$
language sql
stable
security definer
set search_path = public;
create or replace function public.can_see_user(p_org uuid, p_user uuid)
returns boolean
as $$
select public.is_owner()
or (
not public.is_org_blocked(p_org)
and (
p_user = auth.uid()
or exists (
select 1
from public.memberships me
where me.org_id = p_org
and me.user_id = auth.uid()
and me.active
and (
me.scope = 'all'
or (
me.role in ('manager', 'sales_manager', 'accountant')
and me.scope not in ('branch', 'reports')
)
or (
me.scope = 'reports'
and exists (
select 1
from public.memberships t
where t.org_id = p_org
and t.user_id = p_user
and t.supervisor_id = auth.uid()
)
)
or (
me.scope = 'branch'
and exists (
select 1
from public.membership_branches mb1
join public.memberships t
on t.org_id = p_org
and t.user_id = p_user
join public.membership_branches mb2
on mb2.membership_id = t.id
and mb2.branch_id = mb1.branch_id
where mb1.membership_id = me.id
)
)
)
)
)
)
$$
language sql
stable
security definer
set search_path = public;
create or replace function public.guard_organization_block()
returns trigger
as $$
begin
if tg_op = 'INSERT' then
if coalesce(new.blocked, false)
and not public.is_owner() then
raise exception 'Only platform owner can block organizations';
end if;
elsif new.blocked is distinct from old.blocked
and not public.is_owner() then
raise exception 'Only platform owner can block organizations';
end if;
return new;
end;
$$
language plpgsql
security definer
set search_path = public;
drop trigger if exists guard_organization_block
on public.organizations;
create trigger guard_organization_block
before insert or update of blocked
on public.organizations
for each row
execute function public.guard_organization_block();
create or replace function public.set_organization_blocked(
p_org uuid,
p_blocked boolean
)
returns setof public.organizations
as $$
begin
if not public.is_owner() then
raise exception 'Only platform owner can block organizations';
end if;
return query
update public.organizations
set blocked = p_blocked,
blocked_at = case when p_blocked then now() else null end,
blocked_by = case when p_blocked then auth.uid() else null end
where id = p_org
returning *;
if not found then
raise exception 'Organization not found';
end if;
end;
$$
language plpgsql
security definer
set search_path = public;
drop policy if exists orgs_member_read on public.organizations;
drop policy if exists orgs_owner_create on public.organizations;
drop policy if exists orgs_manager_update on public.organizations;
create policy orgs_member_read
on public.organizations
for select
using (
public.is_owner()
or exists (
select 1
from public.memberships
where org_id = organizations.id
and user_id = auth.uid()
and active
)
);
create policy orgs_owner_create
on public.organizations
for insert
with check (
public.is_owner()
and coalesce(blocked, false) = false
);
create policy orgs_manager_update
on public.organizations
for update
using (
public.is_owner()
or (
not blocked
and public.my_role(id) = 'manager'
)
)
with check (
public.is_owner()
or (
not blocked
and public.my_role(id) = 'manager'
)
);
drop policy if exists branches_member on public.branches;
drop policy if exists branches_manager_write on public.branches;
drop policy if exists branches_insert on public.branches;
drop policy if exists branches_update on public.branches;
drop policy if exists branches_delete on public.branches;
create policy branches_member
on public.branches
for select
using (public.is_member(org_id));
create policy branches_insert
on public.branches
for insert
with check (
public.is_owner()
or (
kind = 'storage'
and public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
);
create policy branches_update
on public.branches
for update
using (
public.is_owner()
or (
kind = 'storage'
and public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
)
with check (
public.is_owner()
or (
kind = 'storage'
and public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
);
create policy branches_delete
on public.branches
for delete
using (
public.is_owner()
or (
kind = 'storage'
and public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
);
drop policy if exists memberships_manager_write on public.memberships;
create policy memberships_manager_write
on public.memberships
for all
using (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) in ('manager', 'sales_manager', 'accountant')
)
)
with check (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) in ('manager', 'sales_manager', 'accountant')
)
);
drop policy if exists mb_write on public.membership_branches;
create policy mb_write
on public.membership_branches
for all
using (
exists (
select 1
from public.memberships m
where m.id = membership_id
and (
public.is_owner()
or (
public.is_member(m.org_id)
and public.my_role(m.org_id) in ('manager', 'sales_manager', 'accountant')
)
)
)
)
with check (
exists (
select 1
from public.memberships m
where m.id = membership_id
and (
public.is_owner()
or (
public.is_member(m.org_id)
and public.my_role(m.org_id) in ('manager', 'sales_manager', 'accountant')
)
)
)
);
drop policy if exists invitations_manager on public.invitations;
create policy invitations_manager
on public.invitations
for all
using (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
)
with check (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
);
drop policy if exists rates_write on public.rates;
create policy rates_write
on public.rates
for insert
with check (
public.is_owner()
or (
public.is_member(org_id)
and (
user_id = auth.uid()
or public.my_role(org_id) in ('manager', 'sales_manager', 'accountant')
)
)
);
drop policy if exists closed_manager on public.closed_months;
create policy closed_manager
on public.closed_months
for all
using (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) in ('manager', 'sales_manager')
)
)
with check (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) in ('manager', 'sales_manager')
)
);
drop function if exists public.my_pending_invitations();
create function public.my_pending_invitations()
returns table (
id uuid,
org_id uuid,
org_name text,
email text,
role text,
branch_id uuid,
expires_at timestamptz
)
as $$
select
i.id,
i.org_id,
o.name,
i.email::text,
i.role,
i.branch_id,
i.expires_at
from public.invitations as i
join public.organizations as o
on o.id = i.org_id
where i.status = 'pending'
and coalesce(o.blocked, false) = false
and i.expires_at > now()
and lower(i.email::text) =
lower(coalesce(auth.jwt() ->> 'email', ''))
order by i.expires_at;
$$
language sql
stable
security definer
set search_path = public;
create or replace function public.accept_invitation(
p_invitation uuid
)
returns uuid
as $$
declare
inv public.invitations%rowtype;
mid uuid;
my_email text;
begin
my_email :=
lower(coalesce(auth.jwt() ->> 'email', ''));
select *
into inv
from public.invitations
where id = p_invitation
for update;
if not found
or inv.status <> 'pending'
or inv.expires_at <= now()
or public.is_org_blocked(inv.org_id)
or lower(inv.email::text) <> my_email then
raise exception 'Invitation unavailable';
end if;
insert into public.profiles
(id, display_name)
values (auth.uid(), '')
on conflict (id) do nothing;
if inv.role = 'manager' then
update public.memberships
set role = 'assistant_manager',
scope = 'all'
where org_id = inv.org_id
and role = 'manager'
and user_id <> auth.uid();
update public.organizations
set manager_id = auth.uid()
where id = inv.org_id;
end if;
insert into public.memberships
(org_id, user_id, role, scope, active)
values (
inv.org_id,
auth.uid(),
inv.role,
case
when inv.role in ('manager', 'sales_manager', 'accountant') then 'all'
when inv.branch_id is not null then 'branch'
else 'self'
end,
true
)
on conflict (org_id, user_id)
do update
set role = excluded.role,
scope = excluded.scope,
active = true
returning id into mid;
if inv.branch_id is not null then
insert into public.membership_branches
(membership_id, branch_id)
values (mid, inv.branch_id)
on conflict do nothing;
end if;
update public.invitations
set status = 'accepted'
where id = inv.id;
return inv.org_id;
end;
$$
language plpgsql
security definer
set search_path = public;
create or replace function public.transfer_manager(
p_org uuid,
p_new_manager uuid
)
returns void
as $$
begin
if not (
public.is_owner()
or (
not public.is_org_blocked(p_org)
and public.my_role(p_org) = 'manager'
)
) then
raise exception 'Manager transfer denied';
end if;
if not exists (
select 1
from public.memberships
where org_id = p_org
and user_id = p_new_manager
and active
) then
raise exception 'New manager not active';
end if;
update public.memberships
set role = 'assistant_manager',
scope = 'all'
where org_id = p_org
and role = 'manager'
and user_id <> p_new_manager;
update public.memberships
set role = 'manager',
scope = 'all'
where org_id = p_org
and user_id = p_new_manager;
update public.organizations
set manager_id = p_new_manager
where id = p_org;
end;
$$
language plpgsql
security definer
set search_path = public;
grant execute on function
public.set_organization_blocked(uuid, boolean)
to authenticated;
grant execute on function
public.my_pending_invitations()
to authenticated;
grant execute on function
public.accept_invitation(uuid)
to authenticated;
grant execute on function
public.transfer_manager(uuid, uuid)
to authenticated;
commit;
begin;
drop policy if exists orgs_manager_update on public.organizations;
create policy orgs_manager_update
on public.organizations
for update
using (public.is_owner())
with check (public.is_owner());
drop policy if exists invitations_manager on public.invitations;
create policy invitations_manager
on public.invitations
for all
using (public.is_owner())
with check (public.is_owner());
create or replace function public.delete_organization(p_org uuid)
returns void
as $$
begin
if not public.is_owner() then
raise exception 'Only platform owner can delete organizations';
end if;
delete from public.organizations
where id = p_org;
if not found then
raise exception 'Organization not found';
end if;
end;
$$
language plpgsql
security definer
set search_path = public;
grant execute on function
public.delete_organization(uuid)
to authenticated;
commit;
begin;
drop policy if exists branches_insert on public.branches;
drop policy if exists branches_update on public.branches;
drop policy if exists branches_delete on public.branches;
create policy branches_insert
on public.branches
for insert
with check (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
);
create policy branches_update
on public.branches
for update
using (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
)
with check (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
);
create policy branches_delete
on public.branches
for delete
using (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
);
drop policy if exists invitations_manager on public.invitations;
create policy invitations_manager
on public.invitations
for all
using (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) = 'manager'
and role <> 'manager'
)
)
with check (
public.is_owner()
or (
public.is_member(org_id)
and public.my_role(org_id) = 'manager'
and role <> 'manager'
)
);
commit;
begin;
create or replace function public.accept_invitation(
p_invitation uuid
)
returns uuid
as $$
declare
inv public.invitations%rowtype;
mid uuid;
my_email text;
begin
my_email :=
lower(coalesce(auth.jwt() ->> 'email', ''));
select *
into inv
from public.invitations
where id = p_invitation
for update;
if not found
or inv.status <> 'pending'
or inv.expires_at <= now()
or public.is_org_blocked(inv.org_id)
or lower(inv.email::text) <> my_email then
raise exception 'Invitation unavailable';
end if;
insert into public.profiles
(id, display_name)
values (auth.uid(), '')
on conflict (id) do nothing;
if inv.role = 'manager' then
update public.memberships m
set role = 'assistant_manager',
scope = 'all'
where m.org_id = inv.org_id
and m.role = 'manager'
and m.user_id <> auth.uid()
and not exists (
select 1
from public.profiles p
where p.id = m.user_id
and p.platform_owner
);
update public.organizations
set manager_id = auth.uid()
where id = inv.org_id;
end if;
insert into public.memberships
(org_id, user_id, role, scope, active)
values (
inv.org_id,
auth.uid(),
inv.role,
case
when inv.role in ('manager', 'sales_manager', 'accountant') then 'all'
when inv.branch_id is not null then 'branch'
else 'self'
end,
true
)
on conflict (org_id, user_id)
do update
set role = excluded.role,
scope = excluded.scope,
active = true
returning id into mid;
if inv.branch_id is not null then
insert into public.membership_branches
(membership_id, branch_id)
values (mid, inv.branch_id)
on conflict do nothing;
end if;
update public.invitations
set status = 'accepted'
where id = inv.id;
return inv.org_id;
end;
$$
language plpgsql
security definer
set search_path = public;
grant execute on function
public.accept_invitation(uuid)
to authenticated;
commit;

-- Personal invitation link check: anon-safe, pending invitations only.
begin;
create or replace function public.invite_link_info(p_invitation uuid)
returns table (email text, org_name text, role text, status text)
language sql
security definer
set search_path = public
as $$
  select
    case when i.status = 'pending' and i.expires_at > now()
         then i.email::text end,
    case when i.status = 'pending' and i.expires_at > now()
         then o.name end,
    case when i.status = 'pending' and i.expires_at > now()
         then i.role end,
    case when i.status = 'pending' and i.expires_at <= now()
         then 'expired' else i.status end
  from public.invitations i
  join public.organizations o on o.id = i.org_id
  where i.id = p_invitation;
$$;
revoke all on function public.invite_link_info(uuid) from public;
grant execute on function public.invite_link_info(uuid) to anon, authenticated;
commit;
begin;

alter table public.organizations
add column if not exists blocked boolean
not null default false;
alter table public.memberships
add column if not exists status text
not null default 'active';
create or replace function public.is_org_blocked(
p_org uuid)
returns boolean
as $$
select coalesce((
select blocked from public.organizations
where id=p_org),false);
$$
language sql
stable
security definer
set search_path=public;
drop function if exists
public.my_pending_invitations();
create function public.my_pending_invitations()
returns table (
id uuid,org_id uuid,org_name text,
email text,role text,branch_id uuid,
expires_at timestamptz)
as $$
select i.id,i.org_id,o.name,i.email::text,
i.role,i.branch_id,i.expires_at
from public.invitations i
join public.organizations o on o.id=i.org_id
where i.status='pending'
and coalesce(o.blocked,false)=false
and i.expires_at>now()
and lower(i.email::text)=
lower(coalesce(auth.jwt()->>'email',''))
order by i.expires_at;
$$
language sql
stable
security definer
set search_path=public;
grant execute on function
public.my_pending_invitations() to authenticated;
create or replace function public.accept_invitation(
p_invitation uuid)
returns uuid
as $$
declare
inv public.invitations%rowtype;
mid uuid;
my_email text;
begin
my_email:=lower(coalesce(
auth.jwt()->>'email',''));
select * into inv from public.invitations
where id=p_invitation for update;
if not found or inv.status<>'pending'
or inv.expires_at<=now()
or public.is_org_blocked(inv.org_id)
or lower(inv.email::text)<>my_email then
raise exception 'Invitation unavailable';
end if;
insert into public.profiles(id,display_name)
values(auth.uid(),'')
on conflict(id) do nothing;
if inv.role='manager' then
update public.memberships m
set role='assistant_manager',scope='all'
where m.org_id=inv.org_id
and m.role='manager'
and m.user_id<>auth.uid()
and not exists(
select 1 from public.profiles p
where p.id=m.user_id and p.platform_owner);
update public.organizations
set manager_id=auth.uid()
where id=inv.org_id;
end if;
insert into public.memberships(
org_id,user_id,role,scope,active,
status,invited_by,supervisor_id)
values(
inv.org_id,auth.uid(),inv.role,
case when inv.role in(
'manager','sales_manager','accountant')
then 'all'
when inv.branch_id is not null
then 'branch' else 'self' end,
true,'active',inv.invited_by,
case when inv.role='manager'
then null else inv.invited_by end)
on conflict(org_id,user_id) do update
set role=excluded.role,
scope=excluded.scope,
active=true,status='active',
invited_by=excluded.invited_by,
supervisor_id=excluded.supervisor_id
returning id into mid;
delete from public.membership_branches
where membership_id=mid;
if inv.branch_id is not null then
insert into public.membership_branches(
membership_id,branch_id)
values(mid,inv.branch_id)
on conflict do nothing;
end if;
update public.invitations
set status='accepted' where id=inv.id;
return inv.org_id;
end;
$$
language plpgsql
security definer
set search_path=public;
grant execute on function
public.accept_invitation(uuid) to authenticated;
commit;

-- ورژن 2.48: first-run bootstrap (see supabase/first-run-bootstrap.sql).
-- Fresh install: no auth user and no profile -> registration form
-- opens first and the first registered user becomes program manager.
-- ورژن 2.48: first-run bootstrap (Davoud Dec 20 2026:
-- «اگر اصلا کاربری نباشد و برنامه خام باشد برای اولین بار فرم
-- رجیستر باز شود و کاربری که ثبت نام میکند مدیر برنامه باشد»).
-- Run once in Supabase SQL Editor. Idempotent; safe on the live
-- project (users already exist there, so nothing is promoted and
-- public registration stays closed / invite-only).
--
-- Detection: app_needs_bootstrap() is true only when there is no
-- auth user AND no profile at all. The app then opens the
-- registration form on first open; otherwise sign-in only.
-- Atomic claim: a trigger on auth.users, serialized with an
-- advisory lock, makes the very first registered user the
-- program manager (profiles.platform_owner) in the same
-- transaction as the signup, so two simultaneous first signups
-- cannot both win. A partial unique index also allows at most
-- one program manager ever. claim_first_program_manager() is a
-- fallback for a sole user created before this file was run.
-- Guard: anon/authenticated can never set platform_owner
-- themselves through the API.

create or replace function public.app_needs_bootstrap()
returns boolean
language sql stable security definer set search_path = public, auth as $$
  select not exists (select 1 from auth.users)
     and not exists (select 1 from public.profiles)
$$;
revoke all on function public.app_needs_bootstrap() from public;
grant execute on function public.app_needs_bootstrap() to anon, authenticated;

create unique index if not exists profiles_one_platform_owner
  on public.profiles ((true)) where platform_owner;

create or replace function public.guard_platform_owner()
returns trigger
language plpgsql set search_path = public as $$
begin
  if current_user in ('anon', 'authenticated') then
    if tg_op = 'INSERT' and new.platform_owner then
      raise exception 'platform_owner is managed by the server';
    end if;
    if tg_op = 'UPDATE' and new.platform_owner is distinct from old.platform_owner then
      raise exception 'platform_owner is managed by the server';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists guard_platform_owner on public.profiles;
create trigger guard_platform_owner
  before insert or update on public.profiles
  for each row execute function public.guard_platform_owner();

create or replace function public.bootstrap_first_user()
returns trigger
language plpgsql security definer set search_path = public, auth as $$
begin
  perform pg_advisory_xact_lock(hashtext('workhours-group-first-user'));
  if not exists (select 1 from public.profiles)
     and not exists (select 1 from auth.users where id <> new.id) then
    insert into public.profiles (id, platform_owner)
    values (new.id, true)
    on conflict (id) do update set platform_owner = true;
  end if;
  return new;
end $$;
drop trigger if exists bootstrap_first_user on auth.users;
create trigger bootstrap_first_user
  after insert on auth.users
  for each row execute function public.bootstrap_first_user();

create or replace function public.claim_first_program_manager()
returns boolean
language plpgsql security definer set search_path = public, auth as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then return false; end if;
  perform pg_advisory_xact_lock(hashtext('workhours-group-first-user'));
  if exists (select 1 from public.profiles
             where id = v_uid and platform_owner) then
    return true;
  end if;
  if exists (select 1 from public.profiles where platform_owner)
     or exists (select 1 from public.profiles where id <> v_uid)
     or exists (select 1 from auth.users where id <> v_uid) then
    return false;
  end if;
  insert into public.profiles (id, platform_owner)
  values (v_uid, true)
  on conflict (id) do update set platform_owner = true;
  return true;
end $$;
revoke all on function public.claim_first_program_manager() from public;
grant execute on function public.claim_first_program_manager() to authenticated;
-- ورژن 2.50: محدوده بخش چک‌لیست چندانتخابی است، نه کومبوباکس
-- تک‌انتخابی (Davoud Dec 20 2026: «این هم گفته بودم که امکان
-- انتخاب داشته باشد مانند چک کومبو باکس یا چک لیست، اون اختیاری
-- رو هم از عنوان حذف کن»).
-- invitations.branch_ids holds every ticked بخش (null = همه
-- بخش‌ها); invitations.branch_id keeps the first one for older
-- readers. Memberships already store several rows in
-- membership_branches. Run once in Supabase SQL Editor;
-- idempotent.
begin;

alter table public.invitations
  add column if not exists branch_ids uuid[];

update public.invitations
set branch_ids = array[branch_id]
where branch_ids is null and branch_id is not null;

-- Save one person's بخش scope from the invitee edit form.
-- Target by membership (descendant/org member) or by invitee
-- link (direct invitee, pending or accepted). p_branches null
-- or empty = همه بخش‌ها. A branch-scoped caller may only set a
-- non-empty subset of their own بخش‌ها.
create or replace function public.set_member_branches(
  p_membership uuid, p_link uuid, p_branches uuid[])
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  m public.memberships%rowtype;
  l public.invitee_links%rowtype;
  v_org uuid;
  v_membership uuid;
  v_email text;
  v_ids uuid[];
begin
  select array_agg(distinct x) into v_ids
  from unnest(coalesce(p_branches, '{}'::uuid[])) x;
  if p_membership is not null then
    if not public.can_manage_descendant(p_membership) then
      raise exception 'Not allowed';
    end if;
    select * into m from public.memberships
    where id = p_membership;
    v_org := m.org_id; v_membership := m.id;
    select coalesce(
      (select e.email from public.user_emails e
       where e.user_id = m.user_id
       order by e.is_primary desc limit 1),
      (select u.email from auth.users u where u.id = m.user_id), '')
    into v_email;
  else
    select * into l from public.invitee_links
    where id = p_link and inviter_id = auth.uid();
    if not found then raise exception 'Not found'; end if;
    if l.invitee_id = auth.uid() then
      raise exception 'Not allowed';
    end if;
    v_org := l.org_id; v_email := l.email;
    select id into v_membership from public.memberships
    where user_id = l.invitee_id and org_id = l.org_id
    limit 1;
  end if;
  if v_org is null then raise exception 'Not found'; end if;
  if v_ids is not null and exists (
    select 1 from unnest(v_ids) x
    where not exists (select 1 from public.branches b
                      where b.id = x and b.org_id = v_org)) then
    raise exception 'Bad branch';
  end if;
  -- Enforced scope: a branch-scoped caller stays inside their
  -- own بخش‌ها and cannot grant همه بخش‌ها.
  if not public.is_owner()
     and coalesce(public.my_role(v_org), '') <> 'manager'
     and exists (select 1 from public.memberships me
                 where me.org_id = v_org
                   and me.user_id = auth.uid()
                   and me.active and me.scope = 'branch') then
    if v_ids is null or exists (
      select 1 from unnest(v_ids) x
      where not exists (
        select 1 from public.memberships me
        join public.membership_branches mb
          on mb.membership_id = me.id
        where me.org_id = v_org and me.user_id = auth.uid()
          and me.active and mb.branch_id = x)) then
      raise exception 'Not allowed';
    end if;
  end if;
  if v_membership is not null then
    delete from public.membership_branches
    where membership_id = v_membership;
    if v_ids is not null then
      insert into public.membership_branches
        (membership_id, branch_id)
      select v_membership, x from unnest(v_ids) x
      on conflict do nothing;
    end if;
    update public.memberships
    set scope = case
      when role in ('manager', 'sales_manager', 'accountant')
        then 'all'
      when v_ids is not null then 'branch'
      else 'self' end
    where id = v_membership;
  end if;
  update public.invitations
  set branch_ids = v_ids,
      branch_id = case when v_ids is not null
        then v_ids[1] end
  where org_id = v_org and status = 'pending'
    and lower(email::text) = lower(v_email)
    and (p_link is null or invited_by = auth.uid());
end;
$$;
revoke all on function public.set_member_branches(uuid, uuid, uuid[])
  from public;
grant execute on function public.set_member_branches(uuid, uuid, uuid[])
  to authenticated;

-- Invitation policy (role-hierarchy.sql) with multi-بخش scope:
-- a branch-scoped inviter's ticked بخش‌ها must all be their own.
drop policy if exists invitations_manager on public.invitations;
create policy invitations_manager
on public.invitations
for all
using (
  (public.is_owner() and invited_by = auth.uid())
  or (
    not public.is_owner()
    and public.is_member(org_id)
    and public.my_role(org_id) = 'manager'
    and role <> 'manager'
  )
  or (
    not public.is_owner()
    and public.is_member(org_id)
    and public.can_invite_member(org_id, auth.uid())
    and invited_by = auth.uid()
    and role <> 'manager'
    and public.role_rank(role) > public.role_rank(public.my_role(org_id))
  )
)
with check (
  (public.is_owner() and invited_by = auth.uid())
  or (
    not public.is_owner()
    and public.is_member(org_id)
    and public.my_role(org_id) = 'manager'
    and role <> 'manager'
  )
  or (
    not public.is_owner()
    and public.is_member(org_id)
    and public.can_invite_member(org_id, auth.uid())
    and invited_by = auth.uid()
    and role <> 'manager'
    and (
      public.role_rank(role) > public.role_rank(public.my_role(org_id))
      or (public.my_role(org_id) = 'employee' and role = 'employee')
    )
    and (
      not exists (
        select 1 from public.memberships m
        where m.org_id = org_id and m.user_id = auth.uid()
          and m.active and m.scope = 'branch'
      )
      or (
        coalesce(cardinality(branch_ids), 0) > 0
        and not exists (
          select 1 from unnest(branch_ids) x
          where not exists (
            select 1
            from public.memberships m
            join public.membership_branches mb
              on mb.membership_id = m.id
            where m.org_id = org_id and m.user_id = auth.uid()
              and m.active and mb.branch_id = x)
        )
      )
    )
  )
);

-- Member/invitee lists now return every بخش id, not only first.
drop function if exists public.org_members_below(uuid);
create function public.org_members_below(p_org uuid)
returns table (
  membership_id uuid,
  user_id uuid,
  name text,
  email text,
  role text,
  branch_names text,
  inviter_name text,
  inviter_email text,
  status text,
  first_name text,
  last_name text,
  blocked boolean,
  branch_id uuid,
  branch_ids uuid[],
  membership_org_id uuid,
  can_invite_override boolean
)
language sql
stable
security definer
set search_path = public
as $$
  with recursive me as (
    select auth.uid() as uid,
           lower(coalesce(
             (select e.email from public.user_emails e
              where e.user_id = auth.uid()
              order by e.is_primary desc limit 1),
             (select u.email from auth.users u
              where u.id = auth.uid()), '')) as email,
           public.is_owner() as is_owner,
           public.my_role(p_org) as my_role
  ),
  visible as (
    select m.id, m.user_id,
           lower(coalesce(
             (select e.email from public.user_emails e
              where e.user_id = m.user_id
              order by e.is_primary desc limit 1),
             (select u.email from auth.users u
              where u.id = m.user_id), '')) as email
    from public.memberships m, me
    where m.org_id = p_org and m.active
      and m.user_id <> me.uid
      and (
        me.is_owner or me.my_role = 'manager'
        or m.invited_by = me.uid
        or (me.email <> '' and lower(m.invited_by_email) = me.email)
      )
    union
    select c.id, c.user_id,
           lower(coalesce(
             (select e.email from public.user_emails e
              where e.user_id = c.user_id
              order by e.is_primary desc limit 1),
             (select u.email from auth.users u
              where u.id = c.user_id), ''))
    from public.memberships c
    join visible v
      on c.invited_by = v.user_id
      or (v.email <> '' and lower(c.invited_by_email) = v.email)
    where c.org_id = p_org and c.active
  )
  select
    m.id,
    m.user_id,
    coalesce(nullif(trim(coalesce(pr.first_name,'') || ' ' ||
                         coalesce(pr.last_name,'')), ''),
             pr.display_name, ''),
    coalesce(
      (select e.email from public.user_emails e
       where e.user_id = m.user_id
       order by e.is_primary desc limit 1),
      (select u.email from auth.users u where u.id = m.user_id), ''),
    m.role,
    coalesce((select string_agg(b.name, ', ' order by b.name)
              from public.membership_branches mb
              join public.branches b on b.id = mb.branch_id
              where mb.membership_id = m.id), ''),
    coalesce(nullif(trim(coalesce(ip.first_name,'') || ' ' ||
                         coalesce(ip.last_name,'')), ''),
             ip.display_name, ''),
    coalesce(nullif(m.invited_by_email, ''),
      (select e.email from public.user_emails e
       where e.user_id = m.invited_by
       order by e.is_primary desc limit 1),
      (select u.email from auth.users u where u.id = m.invited_by), ''),
    coalesce(m.status, 'active'),
    coalesce(pr.first_name, ''),
    coalesce(pr.last_name, ''),
    coalesce(pr.blocked, false),
    (select mb.branch_id from public.membership_branches mb
     where mb.membership_id = m.id limit 1),
    (select array_agg(mb.branch_id order by b.name)
     from public.membership_branches mb
     join public.branches b on b.id = mb.branch_id
     where mb.membership_id = m.id),
    m.org_id,
    case when jsonb_typeof(m.perms -> 'can_invite') = 'boolean'
      then (m.perms ->> 'can_invite')::boolean end
  from public.memberships m
  join visible v on v.id = m.id
  left join public.profiles pr on pr.id = m.user_id
  left join public.profiles ip on ip.id = m.invited_by
  where m.org_id = p_org and m.active
  order by public.role_rank(m.role), 3, 4;
$$;
revoke all on function public.org_members_below(uuid) from public;
grant execute on function public.org_members_below(uuid) to authenticated;

drop function if exists public.my_all_invitees();
create function public.my_all_invitees()
returns table (
  id uuid, user_id uuid, email text, first_name text,
  last_name text, display_name text, invitee_name text,
  role text, status text, blocked boolean, org_names text,
  last_org_name text, membership_id uuid, membership_org_id uuid,
  branch_id uuid, branch_ids uuid[], pending_count bigint,
  can_invite_override boolean)
as $$
begin
  perform public.claim_my_invitee_links();
  return query
  select l.id, l.invitee_id,
    coalesce((select e.email::text from public.user_emails e
      where e.user_id = l.invitee_id
      order by e.is_primary desc limit 1), u.email, l.email),
    coalesce(p.first_name, ''), coalesce(p.last_name, ''),
    coalesce(p.display_name, ''), l.invitee_name,
    coalesce((select m.role from public.memberships m
      where m.user_id = l.invitee_id and m.org_id = l.org_id
      limit 1), l.role),
    case when l.invitee_id is not null or l.status = 'accepted'
      then 'accepted' else 'pending' end,
    coalesce(p.blocked, false),
    coalesce((select string_agg(distinct o.name, ', ')
      from public.memberships m
      join public.organizations o on o.id = m.org_id
      where m.user_id = l.invitee_id), ''),
    l.org_name,
    (select m.id from public.memberships m
      where m.user_id = l.invitee_id and m.org_id = l.org_id
      limit 1),
    l.org_id,
    (select mb.branch_id from public.memberships m
      join public.membership_branches mb
        on mb.membership_id = m.id
      where m.user_id = l.invitee_id and m.org_id = l.org_id
      limit 1),
    coalesce(
      (select array_agg(mb.branch_id order by b.name)
       from public.memberships m
       join public.membership_branches mb
         on mb.membership_id = m.id
       join public.branches b on b.id = mb.branch_id
       where m.user_id = l.invitee_id and m.org_id = l.org_id),
      (select coalesce(i.branch_ids,
              case when i.branch_id is not null
                then array[i.branch_id] end)
       from public.invitations i
       where i.invited_by = auth.uid() and i.org_id = l.org_id
         and lower(i.email::text) = lower(l.email)
         and i.status = 'pending'
       order by i.expires_at desc limit 1)),
    (select count(*) from public.invitations i
      where i.invited_by = auth.uid() and i.org_id = l.org_id
        and lower(i.email::text) = lower(l.email)
        and i.status = 'pending'),
    coalesce(
      (select case when jsonb_typeof(m.perms -> 'can_invite') = 'boolean'
        then (m.perms ->> 'can_invite')::boolean end
       from public.memberships m
       where m.user_id = l.invitee_id and m.org_id = l.org_id
       limit 1),
      (select case when jsonb_typeof(i.perms -> 'can_invite') = 'boolean'
        then (i.perms ->> 'can_invite')::boolean end
       from public.invitations i
       where i.invited_by = auth.uid() and i.org_id = l.org_id
         and lower(i.email::text) = lower(l.email)
         and i.status = 'pending'
       order by i.expires_at desc limit 1))
  from public.invitee_links l
  left join public.profiles p on p.id = l.invitee_id
  left join auth.users u on u.id = l.invitee_id
  where l.inviter_id = auth.uid()
    and l.invitee_id is distinct from auth.uid()
    and lower(l.email) <> lower(coalesce(auth.jwt() ->> 'email', ''))
    and (l.status in ('pending', 'accepted')
         or l.invitee_id is not null)
    and (l.org_id is null or public.is_owner()
         or exists (select 1 from public.memberships me
           where me.user_id = auth.uid() and me.org_id = l.org_id
             and me.active))
  order by lower(coalesce(p.display_name, l.invitee_name, l.email));
end;
$$ language plpgsql security definer set search_path = public;
grant execute on function public.my_all_invitees() to authenticated;

-- Accepting lands every ticked بخش on the membership.
do $$
begin
  if exists (select 1 from pg_proc
             where proname = 'is_org_blocked') then
    execute $fn$
    create or replace function public.accept_invitation(
      p_invitation uuid)
    returns uuid as $body$
    declare
      inv public.invitations%rowtype;
      mid uuid;
      my_email text;
      v_ids uuid[];
    begin
      my_email := lower(coalesce(auth.jwt() ->> 'email', ''));
      select * into inv from public.invitations
      where id = p_invitation for update;
      if not found or inv.status <> 'pending'
         or inv.expires_at <= now()
         or public.is_org_blocked(inv.org_id)
         or lower(inv.email::text) <> my_email then
        raise exception 'Unavailable';
      end if;
      v_ids := coalesce(inv.branch_ids,
        case when inv.branch_id is not null
          then array[inv.branch_id] end);
      insert into public.profiles (id, display_name)
      values (auth.uid(), '') on conflict (id) do nothing;
      if inv.role = 'manager' then
        update public.memberships m
        set role = 'assistant_manager', scope = 'all'
        where m.org_id = inv.org_id and m.role = 'manager'
          and m.user_id <> auth.uid()
          and not exists (select 1 from public.profiles p
            where p.id = m.user_id and p.platform_owner);
        update public.organizations
        set manager_id = auth.uid() where id = inv.org_id;
      end if;
      insert into public.memberships (
        org_id, user_id, role, scope, active, status, invited_by,
        invited_by_email, supervisor_id, perms)
      values (inv.org_id, auth.uid(), inv.role,
        case when inv.role in
            ('manager', 'sales_manager', 'accountant') then 'all'
          when v_ids is not null then 'branch'
          else 'self' end,
        true, 'active', inv.invited_by,
        coalesce(inv.invited_by_email, ''),
        case when inv.role = 'manager' then null
          else inv.invited_by end,
        inv.perms)
      on conflict (org_id, user_id) do update
        set role = excluded.role, scope = excluded.scope,
          active = true, status = 'active',
          invited_by = excluded.invited_by,
          invited_by_email = excluded.invited_by_email,
          supervisor_id = excluded.supervisor_id,
          perms = excluded.perms
      returning id into mid;
      delete from public.membership_branches
      where membership_id = mid;
      if v_ids is not null then
        insert into public.membership_branches
          (membership_id, branch_id)
        select mid, x from unnest(v_ids) x
        on conflict do nothing;
      end if;
      update public.invitations set status = 'accepted'
      where id = inv.id;
      perform public.claim_my_invitee_links();
      return inv.org_id;
    end;
    $body$ language plpgsql security definer
      set search_path = public;
    $fn$;
    execute 'grant execute on function '
      || 'public.accept_invitation(uuid) to authenticated';
  end if;
end $$;

commit;
-- ورژن 2.51: همه تنظیمات مختص کاربر است و جدا ذخیره می‌شود
-- (Davoud Dec 20 2026: «همه تنظیمات باید مختص کاربر باشد و جدا
-- ذخیره شود. کاربر ۲ تنظیمات را دستکاری میکند تنظیمات کاربر ۱
-- به هم میخورد. دسترسی ها نباید برای همه کاربران نمایش داده
-- شود و باید شخصی سازی شود. مدیر فروش اصلا تنظیمات ندارد»).
--
-- Before: invite-role checkboxes and the invitation template lived
-- in organizations.payroll_rules, shared by everyone, so the
-- organization manager (user 2) changing them changed what the
-- program manager (user 1) saw, and vice versa.
--
-- Now: one public.user_settings row per user + organization,
-- RLS own-row only. Each مدیر برنامه / مدیر مجموعه has his own
-- copy (inviteRoles, inviteTemplates, inviteTemplateLang) and
-- only sees/edits his own in Settings. مدیر فروش and every other
-- role have no Settings tab at all (app), and cannot read or
-- write anyone's settings here either.
--
-- Policy: the مدیر مجموعه's own inviteRoles copy governs whether
-- his members may invite (can_invite_role reads the manager's
-- row). The مدیر برنامه's copy is his personal default and does
-- not overwrite the manager's. Legacy payroll_rules is only the
-- seed/fallback until a personal copy exists.
-- Run once in Supabase SQL Editor; idempotent.
begin;

create table if not exists public.user_settings (
  user_id uuid not null references public.profiles(id) on delete cascade,
  org_id uuid not null references public.organizations(id) on delete cascade,
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, org_id)
);

alter table public.user_settings enable row level security;

drop policy if exists user_settings_own on public.user_settings;
create policy user_settings_own on public.user_settings
for all
using (user_id = auth.uid())
with check (user_id = auth.uid());

revoke all on public.user_settings from anon;
grant select, insert, update, delete on public.user_settings to authenticated;

-- Seed a personal copy for the program manager and for each
-- organization manager from the legacy shared settings, so
-- nobody loses their current checkboxes/template. From here the
-- copies diverge: changing one never touches the other.
insert into public.user_settings (user_id, org_id, settings)
select p.id, o.id,
  jsonb_strip_nulls(jsonb_build_object(
    'inviteRoles', o.payroll_rules -> 'inviteRoles',
    'inviteTemplates', o.payroll_rules -> 'inviteTemplates',
    'inviteTemplateLang', o.payroll_rules -> 'inviteTemplateLang'))
from public.profiles p
cross join public.organizations o
where p.platform_owner
on conflict (user_id, org_id) do nothing;

insert into public.user_settings (user_id, org_id, settings)
select m.user_id, o.id,
  jsonb_strip_nulls(jsonb_build_object(
    'inviteRoles', o.payroll_rules -> 'inviteRoles',
    'inviteTemplates', o.payroll_rules -> 'inviteTemplates',
    'inviteTemplateLang', o.payroll_rules -> 'inviteTemplateLang'))
from public.memberships m
join public.organizations o on o.id = m.org_id
where m.role = 'manager' and m.active
on conflict (user_id, org_id) do nothing;

-- Effective invite-role policy for an organization: the
-- مدیر مجموعه's personal copy, else the legacy shared value.
create or replace function public.effective_invite_roles(p_org uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select case
    when public.is_owner() or public.is_member(p_org) then
      coalesce(
        (select us.settings -> 'inviteRoles'
         from public.user_settings us
         join public.memberships m
           on m.user_id = us.user_id and m.org_id = us.org_id
          and m.role = 'manager' and m.active
         where us.org_id = p_org
           and us.settings ? 'inviteRoles'
         order by us.updated_at desc
         limit 1),
        (select o.payroll_rules -> 'inviteRoles'
         from public.organizations o where o.id = p_org),
        '{}'::jsonb)
    else '{}'::jsonb
  end;
$$;
revoke all on function public.effective_invite_roles(uuid) from public;
grant execute on function public.effective_invite_roles(uuid) to authenticated;

create or replace function public.can_invite_role(p_org uuid, p_role text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    when p_role = 'manager' then true
    else coalesce(
      (public.effective_invite_roles(p_org) ->> p_role)::boolean,
      p_role = 'sales_manager')
  end;
$$;
revoke all on function public.can_invite_role(uuid, text) from public;
grant execute on function public.can_invite_role(uuid, text) to authenticated;

-- The organization row itself (name/currency/timezone and the
-- legacy shared settings) is the program manager's only. An
-- organization manager no longer updates it, so he cannot change
-- shared settings under user 1; his own settings live above.
drop policy if exists orgs_manager_update on public.organizations;
drop policy if exists orgs_owner_update on public.organizations;
create policy orgs_owner_update on public.organizations
for update
using (public.is_owner())
with check (public.is_owner());

commit;
-- ورژن 2.52: با اینکه تیک دعوت مدیر فروش برداشته می‌شود باز هم
-- مدیر فروش می‌تواند دعوت کند (Davoud Dec 20 2026).
--
-- Cause: invite-role checkboxes are an organization access
-- policy, but ورژن 2.51 stored a separate copy per user and only
-- the مدیر مجموعه's copy governed members. Unchecking مدیر فروش
-- in the مدیر برنامه's personal copy changed nothing for the
-- sales manager. Personal settings (previous-app menu, template)
-- stay per user; this one policy now has ONE governing copy:
-- the مدیر مجموعه's user_settings row. Both مدیر برنامه and
-- مدیر مجموعه see that governing copy in Settings and save to
-- it through set_effective_invite_roles, so unchecking applies
-- immediately in the UI, the invitations RLS policy, the email
-- check and the send-invite-email function. A per-person
-- exception (memberships.perms.can_invite boolean) still wins,
-- but only when explicitly set; absent = this policy.
-- Run once in Supabase SQL Editor; idempotent. Requires
-- per-user-settings.sql (user_settings table) first.
begin;

-- Governing policy: مدیر مجموعه's copy, else legacy shared value.
create or replace function public.effective_invite_roles(p_org uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select case
    when public.is_owner() or public.is_member(p_org) then
      coalesce(
        (select us.settings -> 'inviteRoles'
         from public.user_settings us
         join public.memberships m
           on m.user_id = us.user_id and m.org_id = us.org_id
          and m.role = 'manager' and m.active
         where us.org_id = p_org
           and us.settings ? 'inviteRoles'
         order by us.updated_at desc
         limit 1),
        (select o.payroll_rules -> 'inviteRoles'
         from public.organizations o where o.id = p_org),
        '{}'::jsonb)
    else '{}'::jsonb
  end;
$$;
revoke all on function public.effective_invite_roles(uuid) from public;
grant execute on function public.effective_invite_roles(uuid) to authenticated;

-- Save the governing copy. Only مدیر برنامه or مدیر مجموعه.
-- Writes into the مدیر مجموعه's row (merging, so his personal
-- template/personalSettings in the same row are untouched).
-- No active manager yet: the caller's own row governs via the
-- legacy fallback below until a manager exists.
create or replace function public.set_effective_invite_roles(
  p_org uuid, p_roles jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_manager uuid;
  v_target uuid;
begin
  if not (public.is_owner() or public.my_role(p_org) = 'manager') then
    raise exception 'Not allowed';
  end if;
  select m.user_id into v_manager
  from public.memberships m
  where m.org_id = p_org and m.role = 'manager' and m.active
  limit 1;
  v_target := coalesce(v_manager, auth.uid());
  insert into public.user_settings (user_id, org_id, settings)
  values (v_target, p_org,
    jsonb_build_object('inviteRoles', coalesce(p_roles, '{}'::jsonb)))
  on conflict (user_id, org_id) do update
    set settings = public.user_settings.settings
          || jsonb_build_object('inviteRoles', coalesce(p_roles, '{}'::jsonb)),
        updated_at = now();
  if v_manager is null then
    -- Nobody's row governs yet; keep the legacy fallback in sync
    -- so members are governed immediately too.
    update public.organizations
    set payroll_rules = coalesce(payroll_rules, '{}'::jsonb)
          || jsonb_build_object('inviteRoles', coalesce(p_roles, '{}'::jsonb))
    where id = p_org;
  end if;
  return public.effective_invite_roles(p_org);
end;
$$;
revoke all on function public.set_effective_invite_roles(uuid, jsonb) from public;
grant execute on function public.set_effective_invite_roles(uuid, jsonb)
  to authenticated;

-- Role default from the governing policy. Sales manager is on
-- only when the key was never set; an explicit false is final.
create or replace function public.can_invite_role(p_org uuid, p_role text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    when p_role = 'manager' then true
    else coalesce(
      (public.effective_invite_roles(p_org) ->> p_role)::boolean,
      p_role = 'sales_manager')
  end;
$$;
revoke all on function public.can_invite_role(uuid, text) from public;
grant execute on function public.can_invite_role(uuid, text) to authenticated;

-- One member: explicit per-person exception first, else policy.
create or replace function public.can_invite_member(
  p_org uuid, p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((
    select case
      when m.role = 'manager' then true
      when jsonb_typeof(m.perms -> 'can_invite') = 'boolean'
        then (m.perms ->> 'can_invite')::boolean
      else public.can_invite_role(p_org, m.role)
    end
    from public.memberships m
    where m.org_id = p_org and m.user_id = p_user and m.active
    limit 1), false);
$$;
revoke all on function public.can_invite_member(uuid, uuid) from public;
grant execute on function public.can_invite_member(uuid, uuid)
  to authenticated;

commit;

-- ورژن 2.54: تنظیمات حقوق پورسانت و غیره توسط پدرها انجام
-- می‌شود (Davoud Dec 20 2026: «تنظیمات حقوق پورسانت و غیره
-- توسط پدرها انجام میشود (کاربرهایی که امکان حذف ویرایش بلاک
-- و دعوت دارند)»).
--
-- نرخ ساعتی، درصد پورسانت، نرخ تکس و شروع دوره‌ی هر عضو روی
-- عضویت او (memberships.pay_settings) است و فقط پدرش — همان
-- کسی که ویرایش/حذف/بلاک/دعوت روی او دارد (can_manage_
-- descendant، یا دعوت‌کننده‌ی مستقیم در invitee_links) — از
-- فرم ویرایش دعوت‌شده آن را تنظیم می‌کند. دعوت در انتظار آن
-- را روی invitations.pay_settings نگه می‌دارد تا پذیرش.
-- خود عضو در تنظیماتش فقط خواندنی می‌بیند؛ تریگرها جلوی
-- تغییر مستقیم از API را هم می‌گیرند. مدیر برنامه پدر ندارد
-- و تنظیمات خودش را خودش عوض می‌کند. فضای شخصی دست نخورده.
-- Run once in Supabase SQL Editor; idempotent.
begin;

alter table public.memberships
  add column if not exists pay_settings jsonb;
alter table public.invitations
  add column if not exists pay_settings jsonb;

-- Seed from each member's current personal settings so nobody
-- loses the rate/percent/tax/anchor they already had.
do $$
begin
  if to_regclass('public.user_settings') is not null then
    update public.memberships m
    set pay_settings = jsonb_strip_nulls(jsonb_build_object(
      'rate', (us.settings -> 'personalSettings' ->> 'rate')::numeric,
      'percent', (us.settings -> 'personalSettings' ->> 'percent')::numeric,
      'taxRate', (us.settings -> 'personalSettings' ->> 'taxRate')::numeric,
      'anchor', us.settings -> 'personalSettings' ->> 'anchor'))
    from public.user_settings us
    where us.user_id = m.user_id and us.org_id = m.org_id
      and m.pay_settings is null
      and us.settings -> 'personalSettings' is not null;
  end if;
end $$;

-- Parent sets one member's pay settings from the edit form.
-- Target by membership (descendant/org member) or invitee link
-- (direct invitee, pending or accepted), exactly like
-- set_member_can_invite / set_member_branches.
create or replace function public.set_member_pay_settings(
  p_membership uuid, p_link uuid, p_pay jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  l public.invitee_links%rowtype;
  v_pay jsonb;
begin
  if p_pay is null or jsonb_typeof(p_pay) <> 'object'
     or coalesce((p_pay ->> 'rate')::numeric, -1) < 0
     or coalesce((p_pay ->> 'percent')::numeric, -1) < 0
     or coalesce((p_pay ->> 'taxRate')::numeric, -1) < 0
     or coalesce(p_pay ->> 'anchor', '') !~ '^\d{4}-\d{2}-\d{2}$' then
    raise exception 'Bad pay settings';
  end if;
  v_pay := jsonb_build_object(
    'rate', (p_pay ->> 'rate')::numeric,
    'percent', (p_pay ->> 'percent')::numeric,
    'taxRate', (p_pay ->> 'taxRate')::numeric,
    'anchor', p_pay ->> 'anchor');
  if p_membership is not null then
    if not public.can_manage_descendant(p_membership) then
      raise exception 'Not allowed';
    end if;
    update public.memberships set pay_settings = v_pay
    where id = p_membership;
    return;
  end if;
  select * into l from public.invitee_links
  where id = p_link and inviter_id = auth.uid();
  if not found then raise exception 'Not found'; end if;
  if l.invitee_id = auth.uid() then
    raise exception 'Not allowed';
  end if;
  update public.invitations set pay_settings = v_pay
  where invited_by = auth.uid() and org_id = l.org_id
    and lower(email::text) = lower(l.email)
    and status = 'pending';
  if l.invitee_id is not null and l.org_id is not null then
    update public.memberships set pay_settings = v_pay
    where user_id = l.invitee_id and org_id = l.org_id;
  end if;
end;
$$;
revoke all on function
  public.set_member_pay_settings(uuid, uuid, jsonb) from public;
grant execute on function
  public.set_member_pay_settings(uuid, uuid, jsonb)
  to authenticated;

-- A member cannot change his own pay directly through the API:
-- only his parent (can_manage_descendant), the accepting
-- invitation's parent-set value, or SQL/service (auth.uid()
-- null) may change memberships.pay_settings.
create or replace function public.guard_member_pay_settings()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.pay_settings is distinct from old.pay_settings
     and auth.uid() is not null
     and not (old.user_id = auth.uid() and exists (
       select 1 from public.profiles p
       where p.id = old.user_id and p.platform_owner))
     and not public.can_manage_descendant(old.id)
     and not exists (
       select 1 from public.invitations i
       join public.user_emails e
         on e.user_id = old.user_id
        and lower(e.email) = lower(i.email::text)
       where i.org_id = old.org_id
         and i.pay_settings = new.pay_settings)
     and not exists (
       select 1 from public.invitee_links l
       where l.inviter_id = auth.uid()
         and l.invitee_id = old.user_id
         and l.org_id = old.org_id) then
    raise exception 'Pay settings are set by the parent user';
  end if;
  return new;
end;
$$;
drop trigger if exists memberships_pay_guard on public.memberships;
create trigger memberships_pay_guard
before update of pay_settings on public.memberships
for each row execute function public.guard_member_pay_settings();

-- Nor through his own settings row: pay keys saved into
-- user_settings.personalSettings are reverted to the
-- parent-set membership values. مدیر برنامه (no parent) may
-- change his own; his save syncs his membership.
create or replace function public.guard_user_pay_settings()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pay jsonb;
begin
  if new.settings -> 'personalSettings' is null then
    return new;
  end if;
  if exists (select 1 from public.profiles p
             where p.id = new.user_id and p.platform_owner) then
    update public.memberships m
    set pay_settings = jsonb_strip_nulls(jsonb_build_object(
      'rate', (new.settings -> 'personalSettings' ->> 'rate')::numeric,
      'percent', (new.settings -> 'personalSettings' ->> 'percent')::numeric,
      'taxRate', (new.settings -> 'personalSettings' ->> 'taxRate')::numeric,
      'anchor', new.settings -> 'personalSettings' ->> 'anchor'))
    where m.user_id = new.user_id and m.org_id = new.org_id;
    return new;
  end if;
  select m.pay_settings into v_pay
  from public.memberships m
  where m.user_id = new.user_id and m.org_id = new.org_id
  limit 1;
  if v_pay is not null then
    new.settings := jsonb_set(new.settings, '{personalSettings}',
      (new.settings -> 'personalSettings') || v_pay);
  end if;
  return new;
end;
$$;
do $$
begin
  if to_regclass('public.user_settings') is not null then
    drop trigger if exists user_settings_pay_guard
      on public.user_settings;
    create trigger user_settings_pay_guard
    before insert or update on public.user_settings
    for each row execute function public.guard_user_pay_settings();
  end if;
end $$;

-- Member/invitee lists now return every بخش id, not only first.
drop function if exists public.org_members_below(uuid);
create function public.org_members_below(p_org uuid)
returns table (
  membership_id uuid,
  user_id uuid,
  name text,
  email text,
  role text,
  branch_names text,
  inviter_name text,
  inviter_email text,
  status text,
  first_name text,
  last_name text,
  blocked boolean,
  branch_id uuid,
  branch_ids uuid[],
  membership_org_id uuid,
  can_invite_override boolean,
  pay_settings jsonb
)
language sql
stable
security definer
set search_path = public
as $$
  with recursive me as (
    select auth.uid() as uid,
           lower(coalesce(
             (select e.email from public.user_emails e
              where e.user_id = auth.uid()
              order by e.is_primary desc limit 1),
             (select u.email from auth.users u
              where u.id = auth.uid()), '')) as email,
           public.is_owner() as is_owner,
           public.my_role(p_org) as my_role
  ),
  visible as (
    select m.id, m.user_id,
           lower(coalesce(
             (select e.email from public.user_emails e
              where e.user_id = m.user_id
              order by e.is_primary desc limit 1),
             (select u.email from auth.users u
              where u.id = m.user_id), '')) as email
    from public.memberships m, me
    where m.org_id = p_org and m.active
      and m.user_id <> me.uid
      and (
        me.is_owner or me.my_role = 'manager'
        or m.invited_by = me.uid
        or (me.email <> '' and lower(m.invited_by_email) = me.email)
      )
    union
    select c.id, c.user_id,
           lower(coalesce(
             (select e.email from public.user_emails e
              where e.user_id = c.user_id
              order by e.is_primary desc limit 1),
             (select u.email from auth.users u
              where u.id = c.user_id), ''))
    from public.memberships c
    join visible v
      on c.invited_by = v.user_id
      or (v.email <> '' and lower(c.invited_by_email) = v.email)
    where c.org_id = p_org and c.active
  )
  select
    m.id,
    m.user_id,
    coalesce(nullif(trim(coalesce(pr.first_name,'') || ' ' ||
                         coalesce(pr.last_name,'')), ''),
             pr.display_name, ''),
    coalesce(
      (select e.email from public.user_emails e
       where e.user_id = m.user_id
       order by e.is_primary desc limit 1),
      (select u.email from auth.users u where u.id = m.user_id), ''),
    m.role,
    coalesce((select string_agg(b.name, ', ' order by b.name)
              from public.membership_branches mb
              join public.branches b on b.id = mb.branch_id
              where mb.membership_id = m.id), ''),
    coalesce(nullif(trim(coalesce(ip.first_name,'') || ' ' ||
                         coalesce(ip.last_name,'')), ''),
             ip.display_name, ''),
    coalesce(nullif(m.invited_by_email, ''),
      (select e.email from public.user_emails e
       where e.user_id = m.invited_by
       order by e.is_primary desc limit 1),
      (select u.email from auth.users u where u.id = m.invited_by), ''),
    coalesce(m.status, 'active'),
    coalesce(pr.first_name, ''),
    coalesce(pr.last_name, ''),
    coalesce(pr.blocked, false),
    (select mb.branch_id from public.membership_branches mb
     where mb.membership_id = m.id limit 1),
    (select array_agg(mb.branch_id order by b.name)
     from public.membership_branches mb
     join public.branches b on b.id = mb.branch_id
     where mb.membership_id = m.id),
    m.org_id,
    case when jsonb_typeof(m.perms -> 'can_invite') = 'boolean'
      then (m.perms ->> 'can_invite')::boolean end,
    m.pay_settings
  from public.memberships m
  join visible v on v.id = m.id
  left join public.profiles pr on pr.id = m.user_id
  left join public.profiles ip on ip.id = m.invited_by
  where m.org_id = p_org and m.active
  order by public.role_rank(m.role), 3, 4;
$$;
revoke all on function public.org_members_below(uuid) from public;
grant execute on function public.org_members_below(uuid) to authenticated;

drop function if exists public.my_all_invitees();
create function public.my_all_invitees()
returns table (
  id uuid, user_id uuid, email text, first_name text,
  last_name text, display_name text, invitee_name text,
  role text, status text, blocked boolean, org_names text,
  last_org_name text, membership_id uuid, membership_org_id uuid,
  branch_id uuid, branch_ids uuid[], pending_count bigint,
  can_invite_override boolean, pay_settings jsonb)
as $$
begin
  perform public.claim_my_invitee_links();
  return query
  select l.id, l.invitee_id,
    coalesce((select e.email::text from public.user_emails e
      where e.user_id = l.invitee_id
      order by e.is_primary desc limit 1), u.email, l.email),
    coalesce(p.first_name, ''), coalesce(p.last_name, ''),
    coalesce(p.display_name, ''), l.invitee_name,
    coalesce((select m.role from public.memberships m
      where m.user_id = l.invitee_id and m.org_id = l.org_id
      limit 1), l.role),
    case when l.invitee_id is not null or l.status = 'accepted'
      then 'accepted' else 'pending' end,
    coalesce(p.blocked, false),
    coalesce((select string_agg(distinct o.name, ', ')
      from public.memberships m
      join public.organizations o on o.id = m.org_id
      where m.user_id = l.invitee_id), ''),
    l.org_name,
    (select m.id from public.memberships m
      where m.user_id = l.invitee_id and m.org_id = l.org_id
      limit 1),
    l.org_id,
    (select mb.branch_id from public.memberships m
      join public.membership_branches mb
        on mb.membership_id = m.id
      where m.user_id = l.invitee_id and m.org_id = l.org_id
      limit 1),
    coalesce(
      (select array_agg(mb.branch_id order by b.name)
       from public.memberships m
       join public.membership_branches mb
         on mb.membership_id = m.id
       join public.branches b on b.id = mb.branch_id
       where m.user_id = l.invitee_id and m.org_id = l.org_id),
      (select coalesce(i.branch_ids,
              case when i.branch_id is not null
                then array[i.branch_id] end)
       from public.invitations i
       where i.invited_by = auth.uid() and i.org_id = l.org_id
         and lower(i.email::text) = lower(l.email)
         and i.status = 'pending'
       order by i.expires_at desc limit 1)),
    (select count(*) from public.invitations i
      where i.invited_by = auth.uid() and i.org_id = l.org_id
        and lower(i.email::text) = lower(l.email)
        and i.status = 'pending'),
    coalesce(
      (select case when jsonb_typeof(m.perms -> 'can_invite') = 'boolean'
        then (m.perms ->> 'can_invite')::boolean end
       from public.memberships m
       where m.user_id = l.invitee_id and m.org_id = l.org_id
       limit 1),
      (select case when jsonb_typeof(i.perms -> 'can_invite') = 'boolean'
        then (i.perms ->> 'can_invite')::boolean end
       from public.invitations i
       where i.invited_by = auth.uid() and i.org_id = l.org_id
         and lower(i.email::text) = lower(l.email)
         and i.status = 'pending'
       order by i.expires_at desc limit 1)),
    coalesce(
      (select m.pay_settings from public.memberships m
       where m.user_id = l.invitee_id and m.org_id = l.org_id
       limit 1),
      (select i.pay_settings from public.invitations i
       where i.invited_by = auth.uid() and i.org_id = l.org_id
         and lower(i.email::text) = lower(l.email)
         and i.status = 'pending'
       order by i.expires_at desc limit 1))
  from public.invitee_links l
  left join public.profiles p on p.id = l.invitee_id
  left join auth.users u on u.id = l.invitee_id
  where l.inviter_id = auth.uid()
    and l.invitee_id is distinct from auth.uid()
    and lower(l.email) <> lower(coalesce(auth.jwt() ->> 'email', ''))
    and (l.status in ('pending', 'accepted')
         or l.invitee_id is not null)
    and (l.org_id is null or public.is_owner()
         or exists (select 1 from public.memberships me
           where me.user_id = auth.uid() and me.org_id = l.org_id
             and me.active))
  order by lower(coalesce(p.display_name, l.invitee_name, l.email));
end;
$$ language plpgsql security definer set search_path = public;
grant execute on function public.my_all_invitees() to authenticated;

-- Accepting lands every ticked بخش and the parent-set pay
-- settings on the membership.
do $$
begin
  if exists (select 1 from pg_proc
             where proname = 'is_org_blocked') then
    execute $fn$
    create or replace function public.accept_invitation(
      p_invitation uuid)
    returns uuid as $body$
    declare
      inv public.invitations%rowtype;
      mid uuid;
      my_email text;
      v_ids uuid[];
    begin
      my_email := lower(coalesce(auth.jwt() ->> 'email', ''));
      select * into inv from public.invitations
      where id = p_invitation for update;
      if not found or inv.status <> 'pending'
         or inv.expires_at <= now()
         or public.is_org_blocked(inv.org_id)
         or lower(inv.email::text) <> my_email then
        raise exception 'Unavailable';
      end if;
      v_ids := coalesce(inv.branch_ids,
        case when inv.branch_id is not null
          then array[inv.branch_id] end);
      insert into public.profiles (id, display_name)
      values (auth.uid(), '') on conflict (id) do nothing;
      if inv.role = 'manager' then
        update public.memberships m
        set role = 'assistant_manager', scope = 'all'
        where m.org_id = inv.org_id and m.role = 'manager'
          and m.user_id <> auth.uid()
          and not exists (select 1 from public.profiles p
            where p.id = m.user_id and p.platform_owner);
        update public.organizations
        set manager_id = auth.uid() where id = inv.org_id;
      end if;
      insert into public.memberships (
        org_id, user_id, role, scope, active, status, invited_by,
        invited_by_email, supervisor_id, perms, pay_settings)
      values (inv.org_id, auth.uid(), inv.role,
        case when inv.role in
            ('manager', 'sales_manager', 'accountant') then 'all'
          when v_ids is not null then 'branch'
          else 'self' end,
        true, 'active', inv.invited_by,
        coalesce(inv.invited_by_email, ''),
        case when inv.role = 'manager' then null
          else inv.invited_by end,
        inv.perms, inv.pay_settings)
      on conflict (org_id, user_id) do update
        set role = excluded.role, scope = excluded.scope,
          active = true, status = 'active',
          invited_by = excluded.invited_by,
          invited_by_email = excluded.invited_by_email,
          supervisor_id = excluded.supervisor_id,
          perms = excluded.perms,
          pay_settings = coalesce(excluded.pay_settings,
            public.memberships.pay_settings)
      returning id into mid;
      delete from public.membership_branches
      where membership_id = mid;
      if v_ids is not null then
        insert into public.membership_branches
          (membership_id, branch_id)
        select mid, x from unnest(v_ids) x
        on conflict do nothing;
      end if;
      update public.invitations set status = 'accepted'
      where id = inv.id;
      perform public.claim_my_invitee_links();
      return inv.org_id;
    end;
    $body$ language plpgsql security definer
      set search_path = public;
    $fn$;
    execute 'grant execute on function '
      || 'public.accept_invitation(uuid) to authenticated';
  end if;
end $$;

commit;

-- ورژن 2.56: a deleted user is NOT an existing account.
-- Davoud Dec 21: «کاربر ۲ را حذف کرده ام چرا دعوت با ایمیل تیک ندارد؟»
-- Cause: email_has_account / invite_link_info counted any leftover
-- public.user_emails row, and the client counted the preserved
-- invitee-link row and the old accepted invitation. Those survive
-- whole-user delete on purpose (parent email + org), so a deleted
-- email looked like a member and ارسال ایمیل stayed unticked.
-- Fix: an email has an account only when a live auth.users row
-- stands behind it. Orphan user_emails/profiles rows (no auth user)
-- are cleaned up. Run once in Supabase SQL Editor; idempotent.
begin;

delete from public.user_emails e
where not exists (select 1 from auth.users u where u.id = e.user_id);

delete from public.profiles p
where not exists (select 1 from auth.users u where u.id = p.id);

create or replace function public.email_has_account(p_email text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    when public.is_owner()
      or exists (select 1 from public.memberships m
                 where m.user_id = auth.uid() and m.active
                   and public.can_invite_member(m.org_id, m.user_id))
    then
      exists (select 1 from auth.users u where lower(u.email) = lower(p_email))
      or exists (
        select 1
        from public.user_emails e
        join auth.users u on u.id = e.user_id
        where lower(e.email) = lower(p_email)
      )
    else false
  end;
$$;
revoke all on function public.email_has_account(text) from public;
grant execute on function public.email_has_account(text) to authenticated;

drop function if exists public.invite_link_info(uuid);
create function public.invite_link_info(p_invitation uuid)
returns table (email text, org_name text, role text, status text, has_account boolean)
language sql
security definer
set search_path = public
as $$
  select
    case when i.status = 'pending' and i.expires_at > now() then i.email::text end,
    case when i.status = 'pending' and i.expires_at > now() then o.name end,
    case when i.status = 'pending' and i.expires_at > now() then i.role end,
    case when i.status = 'pending' and i.expires_at <= now() then 'expired' else i.status end,
    case when i.status = 'pending' and i.expires_at > now() then
      exists (select 1 from auth.users u where lower(u.email) = lower(i.email))
      or exists (
        select 1
        from public.user_emails e
        join auth.users u on u.id = e.user_id
        where lower(e.email) = lower(i.email)
      )
    else false end
  from public.invitations i
  join public.organizations o on o.id = i.org_id
  where i.id = p_invitation;
$$;
revoke all on function public.invite_link_info(uuid) from public;
grant execute on function public.invite_link_info(uuid) to anon, authenticated;

commit;
-- ورژن 2.58: وقتی مجموعه پاک میشود شعبه ها و همه چیز مربوط به
-- شعبه ها باید حذف شوند (Davoud Dec 21, 2026).
-- Deleting an organization deletes its branches and everything
-- related: memberships, branch scopes, invitations, records,
-- rates, closed months, per-user settings, invitee links, audit
-- rows and transfers. Most tables already cascade from
-- organizations, but invitee_links / audit_log / transfers carry
-- a plain org id, so delete_organization now removes every
-- related row explicitly, in one transaction.
-- Run once in Supabase SQL Editor; idempotent.
begin;

create or replace function public.delete_organization(p_org uuid)
returns void
as $$
begin
  if not public.is_owner() then
    raise exception 'Only platform owner can delete organizations';
  end if;
  if not exists (select 1 from public.organizations where id = p_org) then
    raise exception 'Organization not found';
  end if;

  -- Branch scopes first (membership_branches joins both sides).
  if to_regclass('public.membership_branches') is not null then
    delete from public.membership_branches mb
    using public.memberships m
    where mb.membership_id = m.id and m.org_id = p_org;
    delete from public.membership_branches mb
    using public.branches b
    where mb.branch_id = b.id and b.org_id = p_org;
  end if;

  delete from public.records where org_id = p_org;
  delete from public.rates where org_id = p_org;
  delete from public.invitations where org_id = p_org;
  delete from public.memberships where org_id = p_org;
  delete from public.branches where org_id = p_org;
  delete from public.closed_months where org_id = p_org;

  if to_regclass('public.user_settings') is not null then
    delete from public.user_settings where org_id = p_org;
  end if;
  if to_regclass('public.invitee_links') is not null then
    delete from public.invitee_links where org_id = p_org;
  end if;
  if to_regclass('public.audit_log') is not null then
    delete from public.audit_log where org_id = p_org;
  end if;
  if to_regclass('public.transfers') is not null then
    delete from public.transfers where dest_org_id = p_org;
  end if;

  delete from public.organizations where id = p_org;
end;
$$
language plpgsql
security definer
set search_path = public;

grant execute on function public.delete_organization(uuid) to authenticated;

commit;

-- ورژن 2.64: invitation drafts.
-- Same as invitation-drafts.sql.
begin;
alter table
public.invitations
add column if not exists
invitee_name text
not null default '';
alter table
public.invitations
add column if not exists
language text
not null default '';
alter table
public.invitations
drop constraint if exists
invitations_status_check;
alter table
public.invitations
add constraint
invitations_status_check
check (
status in (
'draft',
'pending',
'accepted',
'cancelled',
'expired'));
create or replace function
public.invitation_link_sync()
returns trigger
as $$
declare
v_org text;
begin
select name into v_org
from public.organizations
where id = new.org_id;
if new.invited_by
is not null
and coalesce(
new.invited_by_email,
'') = '' then
select lower(email)
into new.invited_by_email
from auth.users
where id = new.invited_by;
new.invited_by_email :=
coalesce(
new.invited_by_email,
'');
end if;
if new.status = 'draft'
or new.status = 'cancelled'
then
return new;
end if;
perform
public.sync_invitee_link_org(
new.invited_by,
null,
new.email::text,
coalesce(
new.invitee_name,
''),
new.role,
v_org,
new.status,
new.id,
new.org_id);
return new;
end;
$$
language plpgsql
security definer
set search_path = public;
drop trigger if exists
invitation_link_sync
on public.invitations;
create trigger
invitation_link_sync
before insert
or update of
email,
role,
status,
invited_by,
org_id,
invitee_name,
language
on public.invitations
for each row
execute function
public.invitation_link_sync();
commit;
begin;
drop function if exists
  public.my_all_invitees();
create function
  public.my_all_invitees()
returns table (
  id uuid, user_id uuid, email text,
  first_name text,
  last_name text, display_name text,
  invitee_name text,
  role text, status text, blocked
  boolean, org_names text,
  last_org_name text, membership_id
  uuid, membership_org_id uuid,
  branch_id uuid, branch_ids uuid[],
  pending_count bigint,
  can_invite_override boolean,
  pay_settings jsonb)
as $$
begin
  perform
  public.claim_my_invitee_links();
  update public.invitee_links l
  set invitee_id = u.id
  from auth.users u
  where l.inviter_id = auth.uid()
    and l.invitee_id is null
    and lower(u.email) =
  lower(l.email)
    and exists (
      select 1 from public.invitations
  i
      where i.invited_by = auth.uid()
        and i.org_id = l.org_id
        and lower(i.email::text) =
  lower(l.email)
        and i.status = 'pending');
  return query
  select l.id, l.invitee_id,
    coalesce((select e.email::text
  from public.user_emails e
      where e.user_id = l.invitee_id
      order by e.is_primary desc limit
  1), u.email, l.email),
    coalesce(p.first_name, ''),
  coalesce(p.last_name, ''),
    coalesce(p.display_name, ''),
  l.invitee_name,
    coalesce((select m.role from
  public.memberships m
      where m.user_id = l.invitee_id
  and m.org_id = l.org_id
      limit 1), l.role),
    case
      when exists (
        select 1 from
  public.memberships mm
        where mm.user_id =
  l.invitee_id
          and mm.org_id = l.org_id)
        then 'accepted'
      when l.invitee_id is not null
  and exists (
        select 1 from
  public.invitations i
        where i.invited_by =
  auth.uid()
          and i.org_id = l.org_id
          and lower(i.email::text) =
  lower(l.email)
          and i.status = 'pending')
        then 'waiting_acceptance'
      when l.status = 'accepted' then
  'accepted'
      else 'pending' end,
    coalesce(p.blocked, false),
    coalesce(nullif((select
  string_agg(distinct o.name, ', ')
      from public.memberships m
      join public.organizations o on
  o.id = m.org_id
      where m.user_id = l.invitee_id),
  ''), l.org_name),
    l.org_name,
    (select m.id from
  public.memberships m
      where m.user_id = l.invitee_id
  and m.org_id = l.org_id
      limit 1),
    l.org_id,
    (select mb.branch_id from
  public.memberships m
      join public.membership_branches
  mb
        on mb.membership_id = m.id
      where m.user_id = l.invitee_id
  and m.org_id = l.org_id
      limit 1),
    coalesce(
      (select array_agg(mb.branch_id
  order by b.name)
       from public.memberships m
       join public.membership_branches
  mb
         on mb.membership_id = m.id
       join public.branches b on b.id
  = mb.branch_id
       where m.user_id = l.invitee_id
  and m.org_id = l.org_id),
      (select coalesce(i.branch_ids,
              case when i.branch_id is
  not null
                then
  array[i.branch_id] end)
       from public.invitations i
       where i.invited_by = auth.uid()
  and i.org_id = l.org_id
         and lower(i.email::text) =
  lower(l.email)
         and i.status = 'pending'
       order by i.expires_at desc
  limit 1)),
    (select count(*) from
  public.invitations i
      where i.invited_by = auth.uid()
  and i.org_id = l.org_id
        and lower(i.email::text) =
  lower(l.email)
        and i.status = 'pending'),
    coalesce(
      (select case when
  jsonb_typeof(m.perms ->
  'can_invite') = 'boolean'
        then (m.perms ->>
  'can_invite')::boolean end
       from public.memberships m
       where m.user_id = l.invitee_id
  and m.org_id = l.org_id
       limit 1),
      (select case when
  jsonb_typeof(i.perms ->
  'can_invite') = 'boolean'
        then (i.perms ->>
  'can_invite')::boolean end
       from public.invitations i
       where i.invited_by = auth.uid()
  and i.org_id = l.org_id
         and lower(i.email::text) =
  lower(l.email)
         and i.status = 'pending'
       order by i.expires_at desc
  limit 1)),
    coalesce(
      (select m.pay_settings from
  public.memberships m
       where m.user_id = l.invitee_id
  and m.org_id = l.org_id
       limit 1),
      (select i.pay_settings from
  public.invitations i
       where i.invited_by = auth.uid()
  and i.org_id = l.org_id
         and lower(i.email::text) =
  lower(l.email)
         and i.status = 'pending'
       order by i.expires_at desc
  limit 1))
  from public.invitee_links l
  left join public.profiles p on p.id
  = l.invitee_id
  left join auth.users u on u.id =
  l.invitee_id
  where l.inviter_id = auth.uid()
    and l.invitee_id is distinct from
  auth.uid()
    and lower(l.email) <>
  lower(coalesce(auth.jwt() ->>
  'email', ''))
    and (l.status in ('pending',
  'accepted')
         or l.invitee_id is not null)
    and (l.org_id is null or
  public.is_owner()
         or exists (select 1 from
  public.memberships me
           where me.user_id =
  auth.uid() and me.org_id = l.org_id
             and me.active))
  order by
  lower(coalesce(p.display_name,
  l.invitee_name, l.email));
end;
$$ language plpgsql security definer
  set search_path = public;
grant execute on function
public.my_all_invitees()
to authenticated;
commit;
begin;
drop function if exists
  public.my_all_invitees();
create function
  public.my_all_invitees()
returns table (
  id uuid, user_id uuid, email text,
  first_name text,
  last_name text, display_name text,
  invitee_name text,
  role text, status text, blocked
  boolean, org_names text,
  last_org_name text, membership_id
  uuid, membership_org_id uuid,
  branch_id uuid, branch_ids uuid[],
  pending_count bigint,
  can_invite_override boolean,
  pay_settings jsonb)
as $$
begin
  perform
  public.claim_my_invitee_links();
  update public.invitee_links l
  set invitee_id = u.id
  from auth.users u
  where l.inviter_id = auth.uid()
    and l.invitee_id is null
    and lower(u.email) =
  lower(l.email)
    and exists (
      select 1 from public.invitations
  i
      where i.invited_by = auth.uid()
        and i.org_id = l.org_id
        and lower(i.email::text) =
  lower(l.email)
        and i.status = 'pending');
  perform
  public.sync_invitee_link_org(
  auth.uid(),
  coalesce(u.id, e.user_id),
  i.email::text,
  coalesce(i.invitee_name, ''),
  i.role, o.name, 'pending',
  i.id, i.org_id)
  from public.invitations i
  join public.organizations o
  on o.id = i.org_id
  left join auth.users u
  on lower(u.email) =
  lower(i.email::text)
  left join public.user_emails e
  on lower(e.email::text) =
  lower(i.email::text)
  where i.status = 'pending'
  and coalesce(u.id, e.user_id)
  is not null
  and (i.invited_by = auth.uid()
  or lower(coalesce(
  i.invited_by_email, '')) =
  lower(coalesce(
  auth.jwt() ->> 'email', '')));
  return query
  select l.id, l.invitee_id,
    coalesce((select e.email::text
  from public.user_emails e
      where e.user_id = l.invitee_id
      order by e.is_primary desc limit
  1), u.email, l.email),
    coalesce(p.first_name, ''),
  coalesce(p.last_name, ''),
    coalesce(p.display_name, ''),
  l.invitee_name,
    coalesce((select m.role from
  public.memberships m
      where m.user_id = l.invitee_id
  and m.org_id = l.org_id
      limit 1), l.role),
    case
      when exists (
        select 1 from
  public.memberships mm
        where mm.user_id =
  l.invitee_id
          and mm.org_id = l.org_id)
        then 'accepted'
      when l.invitee_id is not null
  and exists (
        select 1 from
  public.invitations i
        where i.invited_by =
  auth.uid()
          and i.org_id = l.org_id
          and lower(i.email::text) =
  lower(l.email)
          and i.status = 'pending')
        then 'waiting_acceptance'
      when l.status = 'accepted' then
  'accepted'
      else 'pending' end,
    coalesce(p.blocked, false),
    coalesce(nullif((select
  string_agg(distinct o.name, ', ')
      from public.memberships m
      join public.organizations o on
  o.id = m.org_id
      where m.user_id = l.invitee_id),
  ''), l.org_name),
    l.org_name,
    (select m.id from
  public.memberships m
      where m.user_id = l.invitee_id
  and m.org_id = l.org_id
      limit 1),
    l.org_id,
    (select mb.branch_id from
  public.memberships m
      join public.membership_branches
  mb
        on mb.membership_id = m.id
      where m.user_id = l.invitee_id
  and m.org_id = l.org_id
      limit 1),
    coalesce(
      (select array_agg(mb.branch_id
  order by b.name)
       from public.memberships m
       join public.membership_branches
  mb
         on mb.membership_id = m.id
       join public.branches b on b.id
  = mb.branch_id
       where m.user_id = l.invitee_id
  and m.org_id = l.org_id),
      (select coalesce(i.branch_ids,
              case when i.branch_id is
  not null
                then
  array[i.branch_id] end)
       from public.invitations i
       where i.invited_by = auth.uid()
  and i.org_id = l.org_id
         and lower(i.email::text) =
  lower(l.email)
         and i.status = 'pending'
       order by i.expires_at desc
  limit 1)),
    (select count(*) from
  public.invitations i
      where i.invited_by = auth.uid()
  and i.org_id = l.org_id
        and lower(i.email::text) =
  lower(l.email)
        and i.status = 'pending'),
    coalesce(
      (select case when
  jsonb_typeof(m.perms ->
  'can_invite') = 'boolean'
        then (m.perms ->>
  'can_invite')::boolean end
       from public.memberships m
       where m.user_id = l.invitee_id
  and m.org_id = l.org_id
       limit 1),
      (select case when
  jsonb_typeof(i.perms ->
  'can_invite') = 'boolean'
        then (i.perms ->>
  'can_invite')::boolean end
       from public.invitations i
       where i.invited_by = auth.uid()
  and i.org_id = l.org_id
         and lower(i.email::text) =
  lower(l.email)
         and i.status = 'pending'
       order by i.expires_at desc
  limit 1)),
    coalesce(
      (select m.pay_settings from
  public.memberships m
       where m.user_id = l.invitee_id
  and m.org_id = l.org_id
       limit 1),
      (select i.pay_settings from
  public.invitations i
       where i.invited_by = auth.uid()
  and i.org_id = l.org_id
         and lower(i.email::text) =
  lower(l.email)
         and i.status = 'pending'
       order by i.expires_at desc
  limit 1))
  from public.invitee_links l
  left join public.profiles p on p.id
  = l.invitee_id
  left join auth.users u on u.id =
  l.invitee_id
  where l.inviter_id = auth.uid()
    and l.invitee_id is distinct from
  auth.uid()
    and lower(l.email) <>
  lower(coalesce(auth.jwt() ->>
  'email', ''))
    and (l.status in ('pending',
  'accepted')
         or l.invitee_id is not null)
    and (l.org_id is null or
  public.is_owner()
         or exists (select 1 from
  public.memberships me
           where me.user_id =
  auth.uid() and me.org_id = l.org_id
             and me.active))
  order by
  lower(coalesce(p.display_name,
  l.invitee_name, l.email));
end;
$$ language plpgsql security definer
  set search_path = public;
grant execute on function
public.my_all_invitees()
to authenticated;
commit;

create or replace function
public.guard_pending_invitation()
returns trigger
as $$
begin
if tg_op = 'DELETE' then
if old.status = 'pending'
and old.expires_at > now()
and exists (
select 1
from public.organizations o
where o.id = old.org_id) then
return null;
end if;
return old;
end if;
if old.status = 'pending'
and new.status not in (
'pending', 'accepted',
'cancelled', 'expired') then
new.status := 'pending';
end if;
return new;
end;
$$
language plpgsql
security definer
set search_path = public;
drop trigger if exists
guard_pending_invitation
on public.invitations;
create trigger
guard_pending_invitation
before delete or update of status
on public.invitations
for each row
execute function
public.guard_pending_invitation();
begin;
create table if not exists
public.organization_roles (
id uuid primary key
default gen_random_uuid(),
org_id uuid not null
references public.organizations(id)
on delete cascade,
role_key text not null,
name text not null
check (char_length(btrim(name))
between 1 and 80),
rank_level int not null default 9
check (rank_level between 1 and 20),
can_invite boolean not null
default false,
perms jsonb not null
default '{}'::jsonb,
created_by uuid
references public.profiles(id)
on delete set null,
created_at timestamptz not null
default now(),
updated_at timestamptz not null
default now(),
unique (org_id, role_key)
);
create unique index if not exists
organization_roles_org_name_key
on public.organization_roles
(org_id, lower(btrim(name)));
alter table public.organization_roles
enable row level security;
drop policy if exists
organization_roles_read
on public.organization_roles;
create policy organization_roles_read
on public.organization_roles
for select
using (
public.is_owner()
or public.is_member(org_id)
);
drop policy if exists
organization_roles_write
on public.organization_roles;
create policy organization_roles_write
on public.organization_roles
for all
using (
public.is_owner()
or public.my_role(org_id) = 'manager'
)
with check (
public.is_owner()
or public.my_role(org_id) = 'manager'
);
revoke all on
public.organization_roles from anon;
grant select, insert, update, delete
on public.organization_roles
to authenticated;
alter table public.memberships
drop constraint if exists
memberships_role_check;
alter table public.memberships
add constraint memberships_role_check
check (
role in (
'manager',
'assistant_manager',
'sales_manager',
'store_manager',
'supervisor',
'accountant',
'salesperson',
'warehouse_worker',
'driver',
'installer',
'employee'
)
or role like 'custom:%'
);
create or replace function
public.role_rank(p_role text)
returns int
language sql
immutable
as $$
select case p_role
when 'manager' then 0
when 'assistant_manager' then 1
when 'sales_manager' then 2
when 'store_manager' then 3
when 'supervisor' then 4
when 'accountant' then 5
when 'salesperson' then 6
when 'warehouse_worker' then 7
when 'driver' then 8
when 'installer' then 9
when 'employee' then 10
else 99
end;
$$;
create or replace function
public.role_rank_org(
p_org uuid,
p_role text
)
returns int
language sql
stable
security definer
set search_path = public
as $$
select coalesce(
(
select r.rank_level
from public.organization_roles r
where r.org_id = p_org
and r.role_key = p_role
limit 1
),
public.role_rank(p_role)
);
$$;
revoke all on function
public.role_rank_org(uuid, text)
from public;
grant execute on function
public.role_rank_org(uuid, text)
to authenticated;
create or replace function
public.valid_org_role(
p_org uuid,
p_role text
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
select p_role in (
'manager',
'assistant_manager',
'sales_manager',
'store_manager',
'supervisor',
'accountant',
'salesperson',
'warehouse_worker',
'driver',
'installer',
'employee'
)
or exists (
select 1
from public.organization_roles r
where r.org_id = p_org
and r.role_key = p_role
);
$$;
revoke all on function
public.valid_org_role(uuid, text)
from public;
grant execute on function
public.valid_org_role(uuid, text)
to authenticated;
create or replace function
public.role_perms_org(
p_org uuid,
p_role text
)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
select case
when p_role = 'manager' then
jsonb_build_object(
'can_invite', true,
'view_members', true,
'view_reports', true,
'edit_records', true,
'delete_records', true,
'manage_branches', true,
'export_payroll', true
)
when p_role = 'assistant_manager' then
jsonb_build_object(
'view_members', true,
'view_reports', true,
'edit_records', true
)
when p_role = 'sales_manager' then
jsonb_build_object(
'can_invite', true,
'view_members', true,
'view_reports', true,
'edit_records', true
)
when p_role = 'store_manager' then
jsonb_build_object(
'view_members', true,
'view_reports', true,
'edit_records', true
)
when p_role = 'supervisor' then
jsonb_build_object(
'view_members', true,
'view_reports', true
)
when p_role = 'accountant' then
jsonb_build_object(
'view_members', true,
'view_reports', true,
'export_payroll', true
)
else coalesce(
(
select coalesce(r.perms, '{}'::jsonb)
|| jsonb_build_object(
'can_invite', r.can_invite
)
from public.organization_roles r
where r.org_id = p_org
and r.role_key = p_role
limit 1
),
'{}'::jsonb
)
end;
$$;
revoke all on function
public.role_perms_org(uuid, text)
from public;
grant execute on function
public.role_perms_org(uuid, text)
to authenticated;
create or replace function
public.can_invite_role(
p_org uuid,
p_role text
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
select case
when p_role = 'manager' then true
else coalesce(
(
public.effective_invite_roles(p_org)
->> p_role
)::boolean,
coalesce(
(
public.role_perms_org(p_org, p_role)
->> 'can_invite'
)::boolean,
false
)
)
end;
$$;
revoke all on function
public.can_invite_role(uuid, text)
from public;
grant execute on function
public.can_invite_role(uuid, text)
to authenticated;
create or replace function
public.guard_org_role_value()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
if new.org_id is not null
and not public.valid_org_role(
new.org_id,
new.role
) then
raise exception 'Bad role';
end if;
return new;
end;
$$;
drop trigger if exists
guard_membership_role
on public.memberships;
create trigger guard_membership_role
before insert or update of role, org_id
on public.memberships
for each row
execute function
public.guard_org_role_value();
drop trigger if exists
guard_invitation_role
on public.invitations;
create trigger guard_invitation_role
before insert or update of role, org_id
on public.invitations
for each row
execute function
public.guard_org_role_value();
drop trigger if exists
guard_invitee_link_role
on public.invitee_links;
create trigger guard_invitee_link_role
before insert or update of role, org_id
on public.invitee_links
for each row
execute function
public.guard_org_role_value();
create or replace function
public.guard_custom_role_delete()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
if exists (
select 1
from public.memberships m
where m.org_id = old.org_id
and m.role = old.role_key
)
or exists (
select 1
from public.invitations i
where i.org_id = old.org_id
and i.role = old.role_key
and i.status in ('draft', 'pending')
)
or exists (
select 1
from public.invitee_links l
where l.org_id = old.org_id
and l.role = old.role_key
and l.status in ('pending', 'accepted')
) then
raise exception 'custom_role_in_use';
end if;
return old;
end;
$$;
drop trigger if exists
guard_custom_role_delete
on public.organization_roles;
create trigger guard_custom_role_delete
before delete
on public.organization_roles
for each row
execute function
public.guard_custom_role_delete();
drop policy if exists
invitations_manager
on public.invitations;
create policy invitations_manager
on public.invitations
for all
using (
(
public.is_owner()
and invited_by = auth.uid()
)
or (
not public.is_owner()
and public.is_member(org_id)
and public.my_role(org_id) = 'manager'
and role <> 'manager'
)
or (
not public.is_owner()
and public.is_member(org_id)
and public.can_invite_member(
org_id,
auth.uid()
)
and invited_by = auth.uid()
and role <> 'manager'
and public.role_rank_org(org_id, role)
> public.role_rank_org(
org_id,
public.my_role(org_id)
)
)
)
with check (
public.valid_org_role(org_id, role)
and (
(
public.is_owner()
and invited_by = auth.uid()
)
or (
not public.is_owner()
and public.is_member(org_id)
and public.my_role(org_id) = 'manager'
and role <> 'manager'
)
or (
not public.is_owner()
and public.is_member(org_id)
and public.can_invite_member(
org_id,
auth.uid()
)
and invited_by = auth.uid()
and role <> 'manager'
and (
public.role_rank_org(org_id, role)
> public.role_rank_org(
org_id,
public.my_role(org_id)
)
or (
public.my_role(org_id) = 'employee'
and role = 'employee'
)
)
and (
not exists (
select 1
from public.memberships m
where m.org_id = org_id
and m.user_id = auth.uid()
and m.active
and m.scope = 'branch'
)
or (
coalesce(cardinality(branch_ids), 0) > 0
and not exists (
select 1
from unnest(branch_ids) x
where not exists (
select 1
from public.memberships m
join public.membership_branches mb
on mb.membership_id = m.id
where m.org_id = org_id
and m.user_id = auth.uid()
and m.active
and mb.branch_id = x
)
)
)
)
)
)
);
drop policy if exists branches_insert
on public.branches;
create policy branches_insert
on public.branches
for insert
with check (
public.is_owner()
or (
public.is_member(org_id)
and (
public.my_role(org_id) = 'manager'
or coalesce(
(
public.role_perms_org(
org_id,
public.my_role(org_id)
) ->> 'manage_branches'
)::boolean,
false
)
)
)
);
drop policy if exists branches_update
on public.branches;
create policy branches_update
on public.branches
for update
using (
public.is_owner()
or (
public.is_member(org_id)
and (
public.my_role(org_id) = 'manager'
or coalesce(
(
public.role_perms_org(
org_id,
public.my_role(org_id)
) ->> 'manage_branches'
)::boolean,
false
)
)
)
)
with check (
public.is_owner()
or (
public.is_member(org_id)
and (
public.my_role(org_id) = 'manager'
or coalesce(
(
public.role_perms_org(
org_id,
public.my_role(org_id)
) ->> 'manage_branches'
)::boolean,
false
)
)
)
);
drop policy if exists branches_delete
on public.branches;
create policy branches_delete
on public.branches
for delete
using (
public.is_owner()
or (
public.is_member(org_id)
and (
public.my_role(org_id) = 'manager'
or coalesce(
(
public.role_perms_org(
org_id,
public.my_role(org_id)
) ->> 'manage_branches'
)::boolean,
false
)
)
)
);
create or replace function
public.accept_invitation(
p_invitation uuid
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
inv public.invitations%rowtype;
mid uuid;
my_email text;
v_ids uuid[];
v_perms jsonb;
begin
my_email := lower(
coalesce(auth.jwt() ->> 'email', '')
);
select * into inv
from public.invitations
where id = p_invitation
for update;
if not found
or inv.status <> 'pending'
or inv.expires_at <= now()
or public.is_org_blocked(inv.org_id)
or lower(inv.email::text) <> my_email
or not public.valid_org_role(
inv.org_id,
inv.role
) then
raise exception 'Unavailable';
end if;
v_ids := coalesce(
inv.branch_ids,
case
when inv.branch_id is not null
then array[inv.branch_id]
end
);
v_perms := public.role_perms_org(
inv.org_id,
inv.role
);
insert into public.profiles (
id,
display_name
)
values (
auth.uid(),
''
)
on conflict (id) do nothing;
if inv.role = 'manager' then
update public.memberships m
set role = 'assistant_manager',
scope = 'all'
where m.org_id = inv.org_id
and m.role = 'manager'
and m.user_id <> auth.uid()
and not exists (
select 1
from public.profiles p
where p.id = m.user_id
and p.platform_owner
);
update public.organizations
set manager_id = auth.uid()
where id = inv.org_id;
end if;
insert into public.memberships (
org_id,
user_id,
role,
scope,
active,
status,
invited_by,
invited_by_email,
supervisor_id,
perms,
pay_settings
)
values (
inv.org_id,
auth.uid(),
inv.role,
case
when inv.role in (
'manager',
'sales_manager',
'accountant'
)
or coalesce(
(v_perms ->> 'view_members')::boolean,
false
)
or coalesce(
(v_perms ->> 'view_reports')::boolean,
false
)
or coalesce(
(v_perms ->> 'export_payroll')::boolean,
false
)
then 'all'
when v_ids is not null then 'branch'
else 'self'
end,
true,
'active',
inv.invited_by,
coalesce(inv.invited_by_email, ''),
case
when inv.role = 'manager' then null
else inv.invited_by
end,
inv.perms,
inv.pay_settings
)
on conflict (org_id, user_id) do update
set role = excluded.role,
scope = excluded.scope,
active = true,
status = 'active',
invited_by = excluded.invited_by,
invited_by_email =
excluded.invited_by_email,
supervisor_id = excluded.supervisor_id,
perms = excluded.perms,
pay_settings = coalesce(
excluded.pay_settings,
public.memberships.pay_settings
)
returning id into mid;
delete from public.membership_branches
where membership_id = mid;
if v_ids is not null then
insert into
public.membership_branches (
membership_id,
branch_id
)
select mid, x
from unnest(v_ids) x
on conflict do nothing;
end if;
update public.invitations
set status = 'accepted'
where id = inv.id;
perform public.claim_my_invitee_links();
return inv.org_id;
end;
$$;
revoke all on function
public.accept_invitation(uuid)
from public;
grant execute on function
public.accept_invitation(uuid)
to authenticated;
create or replace function
public.update_descendant_member(
p_membership uuid,
p_first_name text,
p_last_name text,
p_email text,
p_role text,
p_branch uuid,
p_branch_set boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
m public.memberships%rowtype;
v_role text;
v_perms jsonb;
begin
if not public.can_manage_descendant(
p_membership
) then
raise exception 'Not allowed';
end if;
select * into m
from public.memberships
where id = p_membership;
v_role := coalesce(p_role, m.role);
if not public.valid_org_role(
m.org_id,
v_role
) then
raise exception 'Bad role';
end if;
if v_role = 'manager'
and not public.is_owner() then
raise exception 'Not allowed';
end if;
v_perms := public.role_perms_org(
m.org_id,
v_role
);
insert into public.profiles (
id,
first_name,
last_name,
display_name
)
values (
m.user_id,
coalesce(p_first_name, ''),
coalesce(p_last_name, ''),
trim(
coalesce(p_first_name, '')
|| ' '
|| coalesce(p_last_name, '')
)
)
on conflict (id) do update
set first_name = excluded.first_name,
last_name = excluded.last_name,
display_name = excluded.display_name;
if coalesce(btrim(p_email), '') <> '' then
update public.user_emails
set is_primary = false
where user_id = m.user_id
and email <>
lower(btrim(p_email))::citext;
insert into public.user_emails (
user_id,
email,
is_primary
)
values (
m.user_id,
lower(btrim(p_email))::citext,
true
)
on conflict (email) do update
set is_primary = true;
end if;
update public.memberships
set role = v_role,
scope = case
when v_role in (
'manager',
'sales_manager',
'accountant'
)
or coalesce(
(v_perms ->> 'view_members')::boolean,
false
)
or coalesce(
(v_perms ->> 'view_reports')::boolean,
false
)
or coalesce(
(v_perms ->> 'export_payroll')::boolean,
false
)
then 'all'
when p_branch is not null then 'branch'
else scope
end
where id = p_membership;
if p_branch_set then
delete from public.membership_branches
where membership_id = p_membership;
if p_branch is not null then
insert into
public.membership_branches (
membership_id,
branch_id
)
values (
p_membership,
p_branch
)
on conflict do nothing;
end if;
end if;
end;
$$;
revoke all on function
public.update_descendant_member(
uuid, text, text, text,
text, uuid, boolean
)
from public;
grant execute on function
public.update_descendant_member(
uuid, text, text, text,
text, uuid, boolean
)
to authenticated;
create or replace function
public.update_my_invitee_link(
p_link uuid,
p_first_name text,
p_last_name text,
p_email text,
p_role text,
p_branch uuid,
p_branch_set boolean)
returns void
as $$
declare
l public.invitee_links%rowtype;
v_email text :=
lower(btrim(coalesce(
p_email, '')));
m public.memberships%rowtype;
begin
l := public.my_invitee_link(
p_link);
if l.org_id is not null
and not public.valid_org_role(
l.org_id,
p_role
) then
raise exception 'Bad role';
end if;
if l.org_id is null
and p_role like 'custom:%' then
raise exception 'Bad role';
end if;
if p_role = 'manager'
and not public.is_owner()
then
raise exception 'Not allowed';
end if;
if v_email !~
'^[^@\s]+@[^@\s]+\.[^@\s]+$'
then
raise exception 'Bad email';
end if;
if exists (
select 1
from public.invitee_links x
where x.inviter_id =
auth.uid()
and x.id <> l.id
and lower(x.email) =
v_email) then
raise exception 'Duplicate';
end if;
update public.invitee_links
set email = v_email,
invitee_name = btrim(
coalesce(p_first_name, '')
|| ' ' ||
coalesce(p_last_name, '')),
role = p_role,
updated_at = now()
where id = l.id;
update public.invitations
set email = v_email::citext,
role = p_role
where invited_by = auth.uid()
and (l.org_id is null or org_id = l.org_id)
and lower(email::text) =
lower(l.email)
and status = 'pending';
if l.invitee_id is null then
return;
end if;
if exists (
select 1
from public.user_emails e
where e.email =
v_email::citext
and e.user_id <>
l.invitee_id) then
raise exception 'Duplicate';
end if;
insert into public.profiles (
id, first_name,
last_name, display_name)
values (
l.invitee_id,
coalesce(p_first_name, ''),
coalesce(p_last_name, ''),
btrim(coalesce(
p_first_name, '')
|| ' ' || coalesce(
p_last_name, '')))
on conflict (id) do update
set first_name =
excluded.first_name,
last_name =
excluded.last_name,
display_name =
excluded.display_name;
update public.user_emails
set is_primary = false
where user_id =
l.invitee_id
and email <>
v_email::citext;
insert into
public.user_emails (
user_id, email,
is_primary)
values (
l.invitee_id,
v_email::citext, true)
on conflict (email)
do update set
is_primary = true;
select * into m
from public.memberships
where user_id =
l.invitee_id
order by case
when invited_by =
auth.uid() then 0
else 1 end, role
limit 1;
if found then
if p_branch is not null
and not exists (
select 1
from public.branches b
where b.id = p_branch
and b.org_id = m.org_id)
then
raise exception 'Bad branch';
end if;
update public.memberships
set role = p_role,
scope = case
when p_role in (
'manager',
'sales_manager',
'accountant')
or coalesce(
(
public.role_perms_org(
m.org_id,
p_role
) ->> 'view_members'
)::boolean,
false
)
or coalesce(
(
public.role_perms_org(
m.org_id,
p_role
) ->> 'view_reports'
)::boolean,
false
)
or coalesce(
(
public.role_perms_org(
m.org_id,
p_role
) ->> 'export_payroll'
)::boolean,
false
)
then 'all'
when p_branch_set
and p_branch is not null
then 'branch'
when p_branch_set
then 'self'
else scope end
where id = m.id;
if p_branch_set then
delete from
public.membership_branches
where membership_id = m.id;
end if;
if p_branch_set
and p_branch is not null then
insert into
public.membership_branches
(membership_id, branch_id)
values (m.id, p_branch)
on conflict do nothing;
end if;
if p_role = 'manager' then
update
public.organizations
set manager_id =
l.invitee_id
where id = m.org_id;
elsif m.role = 'manager'
then
update
public.organizations
set manager_id = null
where id = m.org_id
and manager_id =
l.invitee_id;
end if;
end if;
end;
$$
language plpgsql
security definer
set search_path = public;
grant execute on function
public.update_my_invitee_link(
uuid, text, text,
text, text, uuid,
boolean)
to authenticated;
commit;

-- invitees-load-fix
begin;
create table if not exists
public.organization_roles (
id uuid primary key
default gen_random_uuid(),
org_id uuid not null
references public.organizations(id)
on delete cascade,
role_key text not null,
name text not null default '',
rank_level int not null default 9,
can_invite boolean not null
default false,
perms jsonb not null
default '{}'::jsonb,
created_by uuid
references public.profiles(id)
on delete set null,
created_at timestamptz
not null default now(),
updated_at timestamptz
not null default now(),
unique (org_id, role_key)
);
create table if not exists
public.invitee_links (
id uuid primary key
default gen_random_uuid(),
inviter_id uuid
references public.profiles(id)
on delete set null,
inviter_email text
not null default '',
invitee_id uuid
references public.profiles(id)
on delete set null,
email text not null default '',
invitee_name text
not null default '',
role text not null
default 'employee',
org_name text not null default '',
org_id uuid
references public.organizations(id)
on delete set null,
status text not null
default 'pending',
invitation_id uuid
references public.invitations(id)
on delete set null,
created_at timestamptz
not null default now(),
updated_at timestamptz
not null default now()
);
alter table public.invitations
add column if not exists
invitee_name text not null default '';
alter table public.invitations
add column if not exists
language text not null default '';
alter table public.invitations
add column if not exists
branch_ids uuid[];
alter table public.invitations
add column if not exists perms jsonb;
alter table public.invitations
add column if not exists
pay_settings jsonb;
alter table public.invitations
add column if not exists
invited_by_email text
not null default '';
alter table public.memberships
add column if not exists perms jsonb;
alter table public.memberships
add column if not exists
pay_settings jsonb;
alter table public.memberships
add column if not exists
invited_by_email text
not null default '';
alter table public.invitee_links
add column if not exists
inviter_email text
not null default '';
alter table public.invitee_links
add column if not exists org_id uuid
references public.organizations(id)
on delete set null;
alter table public.invitee_links
add column if not exists
invitation_id uuid
references public.invitations(id)
on delete set null;
alter table public.invitee_links
add column if not exists
invitee_name text
not null default '';
alter table public.invitee_links
add column if not exists
org_name text not null default '';
alter table public.invitee_links
add column if not exists
status text not null
default 'pending';
alter table public.invitee_links
add column if not exists
role text not null
default 'employee';
alter table public.invitee_links
add column if not exists
updated_at timestamptz
not null default now();
alter table public.profiles
add column if not exists
first_name text not null default '';
alter table public.profiles
add column if not exists
last_name text not null default '';
alter table public.profiles
add column if not exists
blocked boolean not null
default false;
alter table public.invitee_links
enable row level security;
drop policy if exists
invitee_links_own
on public.invitee_links;
create policy invitee_links_own
on public.invitee_links
for all using (
inviter_id = auth.uid()
)
with check (
inviter_id = auth.uid()
);
grant select, insert,
update, delete
on public.invitee_links
to authenticated;
create or replace function
public.sync_invitee_link_org(
p_inviter uuid,
p_invitee uuid,
p_email text,
p_name text,
p_role text,
p_org text,
p_status text,
p_invitation uuid,
p_org_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
v_email text :=
lower(btrim(coalesce(p_email, '')));
v_parent text := '';
v_user uuid := p_invitee;
v_role text :=
coalesce(
nullif(p_role, ''), 'employee'
);
v_id uuid;
begin
if p_inviter is null
or v_email = '' then
return;
end if;
select lower(email)
into v_parent
from auth.users
where id = p_inviter;
if v_user is null then
select u.id into v_user
from auth.users u
where lower(u.email) = v_email
limit 1;
end if;
if v_user is null then
select e.user_id into v_user
from public.user_emails e
where lower(e.email::text) = v_email
limit 1;
end if;
if v_user = p_inviter
or v_email = coalesce(v_parent, '')
then
return;
end if;
if v_role not in (
'manager',
'assistant_manager',
'sales_manager',
'store_manager',
'supervisor',
'accountant',
'salesperson',
'warehouse_worker',
'driver',
'installer',
'employee'
)
and not exists (
select 1
from public.organization_roles r
where r.org_id = p_org_id
and r.role_key = v_role
) then
v_role := 'employee';
end if;
select l.id into v_id
from public.invitee_links l
where lower(l.email) = v_email
and l.org_id is not distinct
from p_org_id
and (
l.inviter_id = p_inviter
or (
l.inviter_id is null
and coalesce(v_parent, '') <> ''
and lower(l.inviter_email) = v_parent
)
)
order by l.updated_at desc
limit 1;
if v_id is null then
insert into public.invitee_links (
inviter_id,
inviter_email,
invitee_id,
email,
invitee_name,
role,
org_name,
org_id,
status,
invitation_id
)
values (
p_inviter,
coalesce(v_parent, ''),
v_user,
v_email,
coalesce(p_name, ''),
v_role,
coalesce(p_org, ''),
p_org_id,
coalesce(p_status, 'pending'),
p_invitation
);
else
update public.invitee_links
set
inviter_id = p_inviter,
inviter_email = case
when coalesce(v_parent, '') <> ''
then v_parent
else inviter_email
end,
invitee_id =
coalesce(v_user, invitee_id),
invitee_name = case
when coalesce(p_name, '') <> ''
then p_name
else invitee_name
end,
role = v_role,
org_name = case
when coalesce(p_org, '') <> ''
then p_org
else org_name
end,
status = case
when p_status = 'accepted'
or status = 'accepted'
then 'accepted'
else coalesce(p_status, status)
end,
invitation_id =
coalesce(p_invitation, invitation_id),
updated_at = now()
where id = v_id;
end if;
end;
$$;
revoke all on function
public.sync_invitee_link_org(
uuid, uuid, text, text, text,
text, text, uuid, uuid
)
from public, anon, authenticated;
create or replace function
public.claim_my_invitee_links()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
v_email text;
begin
if auth.uid() is null then
return;
end if;
v_email := lower(
coalesce(auth.jwt() ->> 'email', '')
);
if v_email = '' then
select lower(au.email)
into v_email
from auth.users au
where au.id = auth.uid();
end if;
if coalesce(v_email, '') = '' then
return;
end if;
insert into public.profiles (
id, display_name
)
values (auth.uid(), '')
on conflict (id) do nothing;
delete from public.invitee_links l
where l.inviter_id is null
and lower(l.inviter_email) = v_email
and exists (
select 1
from public.invitee_links x
where x.inviter_id = auth.uid()
and x.org_id is not distinct
from l.org_id
and lower(x.email) = lower(l.email)
);
update public.invitee_links l
set inviter_id = auth.uid(),
updated_at = now()
where l.inviter_id is null
and lower(l.inviter_email) = v_email
and lower(l.email) <> v_email
and l.org_id is not null
and exists (
select 1
from public.memberships m
where m.user_id = auth.uid()
and m.org_id = l.org_id
and m.active
);
update public.invitations i
set invited_by = auth.uid()
where i.invited_by is null
and lower(
i.invited_by_email
) = v_email
and exists (
select 1
from public.memberships m
where m.user_id = auth.uid()
and m.org_id = i.org_id
and m.active
);
update public.memberships m
set invited_by = auth.uid()
where m.invited_by is null
and lower(
m.invited_by_email
) = v_email
and m.user_id <> auth.uid()
and exists (
select 1
from public.memberships me
where me.user_id = auth.uid()
and me.org_id = m.org_id
and me.active
);
update public.invitee_links l
set invitee_id = auth.uid(),
updated_at = now()
where l.invitee_id is null
and lower(l.email) = v_email
and l.inviter_id is distinct
from auth.uid();
end;
$$;
grant execute on function
public.claim_my_invitee_links()
to authenticated;
create or replace function
public.invitation_link_sync()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
v_org text;
begin
select o.name into v_org
from public.organizations o
where o.id = new.org_id;
if new.invited_by is not null
and coalesce(
new.invited_by_email, ''
) = '' then
select lower(email)
into new.invited_by_email
from auth.users
where id = new.invited_by;
new.invited_by_email :=
coalesce(new.invited_by_email, '');
end if;
perform public.sync_invitee_link_org(
new.invited_by,
null,
new.email::text,
coalesce(new.invitee_name, ''),
new.role,
v_org,
new.status,
new.id,
new.org_id
);
return new;
end;
$$;
drop trigger if exists
invitation_link_sync
on public.invitations;
create trigger invitation_link_sync
before insert or update of
email, role, status,
invited_by, org_id, invitee_name
on public.invitations
for each row
execute function
public.invitation_link_sync();
create or replace function
public.guard_pending_invitation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
if tg_op = 'DELETE' then
if old.status = 'pending'
and old.expires_at > now()
and exists (
select 1
from public.organizations o
where o.id = old.org_id
) then
return null;
end if;
return old;
end if;
if old.status = 'pending'
and new.status not in (
'pending',
'accepted',
'cancelled',
'expired'
) then
new.status := 'pending';
end if;
return new;
end;
$$;
drop trigger if exists
guard_pending_invitation
on public.invitations;
create trigger
guard_pending_invitation
before delete or update of status
on public.invitations
for each row
execute function
public.guard_pending_invitation();
drop function if exists
public.my_all_invitees();
create function
public.my_all_invitees()
returns table (
id uuid,
user_id uuid,
email text,
first_name text,
last_name text,
display_name text,
invitee_name text,
role text,
status text,
blocked boolean,
org_names text,
last_org_name text,
membership_id uuid,
membership_org_id uuid,
branch_id uuid,
branch_ids uuid[],
pending_count bigint,
can_invite_override boolean,
pay_settings jsonb
)
language plpgsql
security definer
set search_path = public
as $$
declare
v_email text := lower(
coalesce(auth.jwt() ->> 'email', '')
);
begin
if v_email = '' then
select lower(au.email)
into v_email
from auth.users au
where au.id = auth.uid();
v_email := coalesce(v_email, '');
end if;
perform
public.claim_my_invitee_links();
update public.invitations i
set invited_by = o.created_by,
invited_by_email = lower(u.email)
from public.organizations o
join auth.users u
on u.id = o.created_by
where i.org_id = o.id
and i.role = 'manager'
and i.status in (
'pending', 'accepted'
)
and i.invited_by is null;
update public.invitations i
set invited_by_email = lower(u.email)
from auth.users u
where u.id = i.invited_by
and coalesce(
i.invited_by_email, ''
) = '';
update public.invitee_links l
set inviter_id = i.invited_by,
inviter_email = coalesce(
nullif(i.invited_by_email, ''),
l.inviter_email
),
updated_at = now()
from public.invitations i
where l.invitation_id = i.id
and l.inviter_id is null
and i.invited_by is not null;
perform public.sync_invitee_link_org(
auth.uid(),
coalesce(u.id, e.user_id),
i.email::text,
coalesce(i.invitee_name, ''),
i.role,
o.name,
i.status,
i.id,
i.org_id
)
from public.invitations i
join public.organizations o
on o.id = i.org_id
left join auth.users u
on lower(u.email) =
lower(i.email::text)
left join public.user_emails e
on lower(e.email::text) =
lower(i.email::text)
where i.status in (
'pending', 'accepted'
)
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
);
update public.invitee_links l
set invitee_id = x.user_id,
updated_at = now()
from (
select u.id as user_id,
lower(u.email) as email
from auth.users u
union
select e.user_id,
lower(e.email::text)
from public.user_emails e
) x
where l.inviter_id = auth.uid()
and l.invitee_id is null
and x.email = lower(l.email);
return query
select
l.id,
l.invitee_id,
coalesce(
(
select e.email::text
from public.user_emails e
where e.user_id = l.invitee_id
order by e.is_primary desc
limit 1
),
u.email,
l.email
),
coalesce(p.first_name, ''),
coalesce(p.last_name, ''),
coalesce(p.display_name, ''),
l.invitee_name,
coalesce(
(
select m.role
from public.memberships m
where m.user_id = l.invitee_id
and m.org_id = l.org_id
limit 1
),
l.role
),
case
when exists (
select 1
from public.memberships mm
where mm.user_id = l.invitee_id
and mm.org_id = l.org_id
)
then 'accepted'
when l.invitee_id is not null
and exists (
select 1
from public.invitations i
where i.org_id = l.org_id
and lower(i.email::text) =
lower(l.email)
and i.status = 'pending'
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
)
)
then 'waiting_acceptance'
when l.status = 'accepted'
then 'accepted'
else 'pending'
end,
coalesce(p.blocked, false),
coalesce(
nullif(
(
select string_agg(
distinct o.name, ', '
)
from public.memberships m
join public.organizations o
on o.id = m.org_id
where m.user_id = l.invitee_id
),
''
),
l.org_name
),
l.org_name,
(
select m.id
from public.memberships m
where m.user_id = l.invitee_id
and m.org_id = l.org_id
limit 1
),
l.org_id,
(
select mb.branch_id
from public.memberships m
join public.membership_branches mb
on mb.membership_id = m.id
where m.user_id = l.invitee_id
and m.org_id = l.org_id
limit 1
),
coalesce(
(
select array_agg(
mb.branch_id order by b.name
)
from public.memberships m
join public.membership_branches mb
on mb.membership_id = m.id
join public.branches b
on b.id = mb.branch_id
where m.user_id = l.invitee_id
and m.org_id = l.org_id
),
(
select coalesce(
i.branch_ids,
case
when i.branch_id is not null
then array[i.branch_id]
end
)
from public.invitations i
where i.org_id = l.org_id
and lower(i.email::text) =
lower(l.email)
and i.status = 'pending'
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
)
order by i.expires_at desc
limit 1
)
),
(
select count(*)
from public.invitations i
where i.org_id = l.org_id
and lower(i.email::text) =
lower(l.email)
and i.status = 'pending'
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
)
),
coalesce(
(
select case
when jsonb_typeof(
m.perms -> 'can_invite'
) = 'boolean'
then (
m.perms ->> 'can_invite'
)::boolean
end
from public.memberships m
where m.user_id = l.invitee_id
and m.org_id = l.org_id
limit 1
),
(
select case
when jsonb_typeof(
i.perms -> 'can_invite'
) = 'boolean'
then (
i.perms ->> 'can_invite'
)::boolean
end
from public.invitations i
where i.org_id = l.org_id
and lower(i.email::text) =
lower(l.email)
and i.status = 'pending'
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
)
order by i.expires_at desc
limit 1
)
),
coalesce(
(
select m.pay_settings
from public.memberships m
where m.user_id = l.invitee_id
and m.org_id = l.org_id
limit 1
),
(
select i.pay_settings
from public.invitations i
where i.org_id = l.org_id
and lower(i.email::text) =
lower(l.email)
and i.status = 'pending'
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
)
order by i.expires_at desc
limit 1
)
)
from public.invitee_links l
left join public.profiles p
on p.id = l.invitee_id
left join auth.users u
on u.id = l.invitee_id
where l.inviter_id = auth.uid()
and l.invitee_id is distinct
from auth.uid()
and lower(l.email) <> v_email
and (
l.status in ('pending', 'accepted')
or l.invitee_id is not null
)
order by lower(
coalesce(
p.display_name,
l.invitee_name,
l.email
)
);
end;
$$;
grant execute on function
public.my_all_invitees()
to authenticated;
create or replace function
public.email_has_account(
p_email text
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
select case
when public.is_owner()
or exists (
select 1
from public.memberships m
where m.user_id = auth.uid()
and m.role = 'manager'
)
then
exists (
select 1
from auth.users u
where lower(u.email) =
lower(p_email)
)
or exists (
select 1
from public.user_emails e
where lower(e.email::text) =
lower(p_email)
)
else false
end;
$$;
revoke all on function
public.email_has_account(text)
from public;
grant execute on function
public.email_has_account(text)
to authenticated;

create or replace function
public.ensure_my_invitee_link(
p_invitation uuid
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
v_id uuid;
v_email text := lower(
coalesce(auth.jwt() ->> 'email', '')
);
begin
perform public.sync_invitee_link_org(
i.invited_by,
null,
i.email::text,
coalesce(i.invitee_name, ''),
i.role,
o.name,
i.status,
i.id,
i.org_id
)
from public.invitations i
join public.organizations o
on o.id = i.org_id
where i.id = p_invitation
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
);
select l.id into v_id
from public.invitee_links l
where l.invitation_id = p_invitation
and l.inviter_id = auth.uid()
order by l.updated_at desc
limit 1;
return v_id;
end;
$$;
grant execute on function
public.ensure_my_invitee_link(uuid)
to authenticated;

commit;

begin;
create table if not exists
public.organization_roles (
id uuid primary key
default gen_random_uuid(),
org_id uuid not null
references public.organizations(id)
on delete cascade,
role_key text not null,
name text not null default '',
rank_level int not null default 9,
can_invite boolean not null
default false,
perms jsonb not null
default '{}'::jsonb,
created_by uuid
references public.profiles(id)
on delete set null,
created_at timestamptz
not null default now(),
updated_at timestamptz
not null default now(),
unique (org_id, role_key)
);
create table if not exists
public.invitee_links (
id uuid primary key
default gen_random_uuid(),
inviter_id uuid
references public.profiles(id)
on delete set null,
inviter_email text
not null default '',
invitee_id uuid
references public.profiles(id)
on delete set null,
email text not null default '',
invitee_name text
not null default '',
role text not null
default 'employee',
org_name text not null default '',
org_id uuid
references public.organizations(id)
on delete set null,
status text not null
default 'pending',
invitation_id uuid
references public.invitations(id)
on delete set null,
created_at timestamptz
not null default now(),
updated_at timestamptz
not null default now()
);
alter table public.invitations
add column if not exists
invitee_name text not null default '';
alter table public.invitations
add column if not exists
language text not null default '';
alter table public.invitations
add column if not exists
branch_ids uuid[];
alter table public.invitations
add column if not exists perms jsonb;
alter table public.invitations
add column if not exists
pay_settings jsonb;
alter table public.invitations
add column if not exists
invited_by_email text
not null default '';
alter table public.memberships
add column if not exists perms jsonb;
alter table public.memberships
add column if not exists
pay_settings jsonb;
alter table public.memberships
add column if not exists
invited_by_email text
not null default '';
alter table public.invitee_links
add column if not exists
inviter_email text
not null default '';
alter table public.invitee_links
add column if not exists org_id uuid
references public.organizations(id)
on delete set null;
alter table public.invitee_links
add column if not exists
invitation_id uuid
references public.invitations(id)
on delete set null;
alter table public.invitee_links
add column if not exists
invitee_name text
not null default '';
alter table public.invitee_links
add column if not exists
org_name text not null default '';
alter table public.invitee_links
add column if not exists
status text not null
default 'pending';
alter table public.invitee_links
add column if not exists
role text not null
default 'employee';
alter table public.invitee_links
add column if not exists
updated_at timestamptz
not null default now();
alter table public.profiles
add column if not exists
first_name text not null default '';
alter table public.profiles
add column if not exists
last_name text not null default '';
alter table public.profiles
add column if not exists
blocked boolean not null
default false;
alter table public.invitee_links
enable row level security;
drop policy if exists
invitee_links_own
on public.invitee_links;
create policy invitee_links_own
on public.invitee_links
for all using (
inviter_id = auth.uid()
)
with check (
inviter_id = auth.uid()
);
grant select, insert,
update, delete
on public.invitee_links
to authenticated;
alter table public.invitee_links
alter column inviter_id
drop not null;
do $$
declare r record;
begin
for r in
select conname
from pg_constraint
where conrelid =
'public.invitee_links'::regclass
and contype = 'f'
and (
conkey @> array[
(
select attnum
from pg_attribute
where attrelid =
'public.invitee_links'::regclass
and attname = 'inviter_id'
)
]
or conkey @> array[
(
select attnum
from pg_attribute
where attrelid =
'public.invitee_links'::regclass
and attname = 'invitee_id'
)
]
)
loop
execute format(
'alter table ' ||
'public.invitee_links ' ||
'drop constraint %I',
r.conname
);
end loop;
end;
$$;
alter table public.invitee_links
drop constraint if exists
invitee_links_inviter_id_fkey;
alter table public.invitee_links
add constraint
invitee_links_inviter_id_fkey
foreign key (inviter_id)
references public.profiles(id)
on delete set null;
alter table public.invitee_links
drop constraint if exists
invitee_links_invitee_id_fkey;
alter table public.invitee_links
add constraint
invitee_links_invitee_id_fkey
foreign key (invitee_id)
references public.profiles(id)
on delete set null;
drop index if exists
public.invitee_links_email_key;
drop index if exists
public.invitee_links_user_key;
delete from public.invitee_links l
using public.invitee_links x
where l.id <> x.id
and l.org_id is not distinct
from x.org_id
and lower(l.email) = lower(x.email)
and (
l.inviter_id = x.inviter_id
or (
coalesce(l.inviter_email, '') <> ''
and lower(l.inviter_email) =
lower(x.inviter_email)
)
or exists (
select 1
from auth.users u
where (
u.id = l.inviter_id
and lower(u.email) =
lower(x.inviter_email)
)
or (
u.id = x.inviter_id
and lower(u.email) =
lower(l.inviter_email)
)
)
)
and (
x.updated_at > l.updated_at
or (
x.updated_at = l.updated_at
and x.id > l.id
)
);
create unique index if not exists
invitee_links_parent_org_child_key
on public.invitee_links
(
lower(inviter_email),
org_id,
lower(email)
)
where inviter_email <> ''
and org_id is not null;
create unique index if not exists
invitee_links_inviter_org_child_key
on public.invitee_links
(
inviter_id,
org_id,
lower(email)
)
where inviter_id is not null
and org_id is not null;
create or replace function
public.sync_invitee_link_org(
p_inviter uuid,
p_invitee uuid,
p_email text,
p_name text,
p_role text,
p_org text,
p_status text,
p_invitation uuid,
p_org_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
v_email text :=
lower(btrim(coalesce(p_email, '')));
v_parent text := '';
v_user uuid := p_invitee;
v_role text :=
coalesce(
nullif(p_role, ''), 'employee'
);
v_id uuid;
begin
if p_inviter is null
or v_email = '' then
return;
end if;
select lower(email)
into v_parent
from auth.users
where id = p_inviter;
if v_user is null then
select u.id into v_user
from auth.users u
where lower(u.email) = v_email
limit 1;
end if;
if v_user is null then
select e.user_id into v_user
from public.user_emails e
where lower(e.email::text) = v_email
limit 1;
end if;
if v_user = p_inviter
or v_email = coalesce(v_parent, '')
then
return;
end if;
if v_role not in (
'manager',
'assistant_manager',
'sales_manager',
'store_manager',
'supervisor',
'accountant',
'salesperson',
'warehouse_worker',
'driver',
'installer',
'employee'
)
and not exists (
select 1
from public.organization_roles r
where r.org_id = p_org_id
and r.role_key = v_role
) then
v_role := 'employee';
end if;
select l.id into v_id
from public.invitee_links l
where lower(l.email) = v_email
and (
l.org_id is not distinct
from p_org_id
or l.org_id is null
)
and (
l.inviter_id = p_inviter
or (
coalesce(v_parent, '') <> ''
and lower(l.inviter_email) =
v_parent
)
)
order by
case
when l.org_id is not distinct
from p_org_id then 0
else 1
end,
l.updated_at desc
limit 1;
if v_id is null then
begin
insert into public.invitee_links (
inviter_id,
inviter_email,
invitee_id,
email,
invitee_name,
role,
org_name,
org_id,
status,
invitation_id
)
values (
p_inviter,
coalesce(v_parent, ''),
v_user,
v_email,
coalesce(p_name, ''),
v_role,
coalesce(p_org, ''),
p_org_id,
coalesce(p_status, 'pending'),
p_invitation
)
returning id into v_id;
exception
when unique_violation then
select l.id into v_id
from public.invitee_links l
where lower(l.email) = v_email
and (
l.org_id is not distinct
from p_org_id
or l.org_id is null
)
and (
l.inviter_id = p_inviter
or (
coalesce(v_parent, '') <> ''
and lower(l.inviter_email) =
v_parent
)
)
order by
case
when l.org_id is not distinct
from p_org_id then 0
else 1
end,
l.updated_at desc
limit 1;
end;
end if;
if v_id is not null then
delete from public.invitee_links l
where l.id <> v_id
and lower(l.email) = v_email
and (
l.inviter_id = p_inviter
or (
coalesce(v_parent, '') <> ''
and lower(l.inviter_email) =
v_parent
)
)
and (
l.org_id is not distinct
from p_org_id
or l.org_id is null
);
update public.invitee_links
set
inviter_id = p_inviter,
inviter_email = case
when coalesce(v_parent, '') <> ''
then v_parent
else inviter_email
end,
invitee_id = case
when p_status = 'pending'
then v_user
else coalesce(v_user, invitee_id)
end,
email = v_email,
invitee_name = case
when coalesce(p_name, '') <> ''
then p_name
else invitee_name
end,
role = v_role,
org_name = case
when coalesce(p_org, '') <> ''
then p_org
else org_name
end,
org_id = p_org_id,
status = case
when p_status = 'pending'
and not exists (
select 1
from public.memberships m
where m.user_id = v_user
and m.org_id = p_org_id
)
then 'pending'
when p_status = 'accepted'
then 'accepted'
else coalesce(p_status, status)
end,
invitation_id =
coalesce(p_invitation, invitation_id),
updated_at = now()
where id = v_id;
end if;
end;
$$;
revoke all on function
public.sync_invitee_link_org(
uuid, uuid, text, text, text,
text, text, uuid, uuid
)
from public, anon, authenticated;
create or replace function
public.claim_my_invitee_links()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
v_email text;
begin
if auth.uid() is null then
return;
end if;
v_email := lower(
coalesce(auth.jwt() ->> 'email', '')
);
if v_email = '' then
select lower(au.email)
into v_email
from auth.users au
where au.id = auth.uid();
end if;
if coalesce(v_email, '') = '' then
return;
end if;
insert into public.profiles (
id, display_name
)
values (auth.uid(), '')
on conflict (id) do nothing;
delete from public.invitee_links l
where l.inviter_id is null
and lower(l.inviter_email) = v_email
and exists (
select 1
from public.invitee_links x
where x.id <> l.id
and (
x.inviter_id = auth.uid()
or lower(x.inviter_email) = v_email
)
and x.org_id is not distinct
from l.org_id
and lower(x.email) = lower(l.email)
and (
x.inviter_id = auth.uid()
or x.updated_at > l.updated_at
or (
x.updated_at = l.updated_at
and x.id > l.id
)
)
);
update public.invitee_links l
set inviter_id = auth.uid(),
updated_at = now()
where l.inviter_id is null
and lower(l.inviter_email) = v_email
and lower(l.email) <> v_email
and l.org_id is not null
and exists (
select 1
from public.memberships m
where m.user_id = auth.uid()
and m.org_id = l.org_id
and m.active
);
update public.invitations i
set invited_by = auth.uid()
where i.invited_by is null
and lower(
i.invited_by_email
) = v_email
and exists (
select 1
from public.memberships m
where m.user_id = auth.uid()
and m.org_id = i.org_id
and m.active
);
update public.memberships m
set invited_by = auth.uid()
where m.invited_by is null
and lower(
m.invited_by_email
) = v_email
and m.user_id <> auth.uid()
and exists (
select 1
from public.memberships me
where me.user_id = auth.uid()
and me.org_id = m.org_id
and me.active
);
update public.invitee_links l
set invitee_id = auth.uid(),
updated_at = now()
where l.invitee_id is null
and lower(l.email) = v_email
and l.inviter_id is distinct
from auth.uid();
end;
$$;
grant execute on function
public.claim_my_invitee_links()
to authenticated;
create or replace function
public.invitation_link_sync()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
v_org text;
begin
select o.name into v_org
from public.organizations o
where o.id = new.org_id;
if new.invited_by is not null
and coalesce(
new.invited_by_email, ''
) = '' then
select lower(email)
into new.invited_by_email
from auth.users
where id = new.invited_by;
new.invited_by_email :=
coalesce(new.invited_by_email, '');
end if;
if new.status = 'draft' then
return new;
end if;
if new.status = 'pending'
and new.invited_by is not null
and not exists (
select 1
from public.memberships m
join auth.users u
on u.id = m.user_id
where m.org_id = new.org_id
and lower(u.email) =
lower(new.email::text)
) then
update public.invitations i
set status = 'cancelled'
where i.id <> new.id
and i.invited_by = new.invited_by
and i.org_id = new.org_id
and lower(i.email::text) =
lower(new.email::text)
and i.status in (
'draft', 'pending'
);
delete from public.invitations i
where i.id <> new.id
and i.invited_by = new.invited_by
and i.org_id = new.org_id
and lower(i.email::text) =
lower(new.email::text)
and i.status in (
'draft',
'cancelled',
'expired',
'accepted'
);
end if;
perform public.sync_invitee_link_org(
new.invited_by,
null,
new.email::text,
coalesce(new.invitee_name, ''),
new.role,
v_org,
new.status,
new.id,
new.org_id
);
return new;
end;
$$;
drop trigger if exists
invitation_link_sync
on public.invitations;
create trigger invitation_link_sync
before insert or update of
email, role, status,
invited_by, org_id, invitee_name
on public.invitations
for each row
execute function
public.invitation_link_sync();
create or replace function
public.guard_pending_invitation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
if tg_op = 'DELETE' then
if old.status = 'pending'
and old.expires_at > now()
and exists (
select 1
from public.organizations o
where o.id = old.org_id
) then
return null;
end if;
return old;
end if;
if old.status = 'pending'
and new.status not in (
'pending',
'accepted',
'cancelled',
'expired'
) then
new.status := 'pending';
end if;
return new;
end;
$$;
drop trigger if exists
guard_pending_invitation
on public.invitations;
create trigger
guard_pending_invitation
before delete or update of status
on public.invitations
for each row
execute function
public.guard_pending_invitation();
drop function if exists
public.my_all_invitees();
create function
public.my_all_invitees()
returns table (
id uuid,
user_id uuid,
email text,
first_name text,
last_name text,
display_name text,
invitee_name text,
role text,
status text,
blocked boolean,
org_names text,
last_org_name text,
membership_id uuid,
membership_org_id uuid,
branch_id uuid,
branch_ids uuid[],
pending_count bigint,
can_invite_override boolean,
pay_settings jsonb
)
language plpgsql
security definer
set search_path = public
as $$
declare
v_email text := lower(
coalesce(auth.jwt() ->> 'email', '')
);
begin
if v_email = '' then
select lower(au.email)
into v_email
from auth.users au
where au.id = auth.uid();
v_email := coalesce(v_email, '');
end if;
perform
public.claim_my_invitee_links();
update public.invitations i
set invited_by = o.created_by,
invited_by_email = lower(u.email)
from public.organizations o
join auth.users u
on u.id = o.created_by
where i.org_id = o.id
and i.role = 'manager'
and i.status in (
'pending', 'accepted'
)
and i.invited_by is null;
update public.invitations i
set invited_by_email = lower(u.email)
from auth.users u
where u.id = i.invited_by
and coalesce(
i.invited_by_email, ''
) = '';
update public.invitee_links l
set inviter_id = i.invited_by,
inviter_email = coalesce(
nullif(i.invited_by_email, ''),
l.inviter_email
),
updated_at = now()
from public.invitations i
where l.invitation_id = i.id
and l.inviter_id is null
and i.invited_by is not null;
perform public.sync_invitee_link_org(
auth.uid(),
coalesce(u.id, e.user_id),
i.email::text,
coalesce(i.invitee_name, ''),
i.role,
o.name,
i.status,
i.id,
i.org_id
)
from public.invitations i
join public.organizations o
on o.id = i.org_id
left join auth.users u
on lower(u.email) =
lower(i.email::text)
left join public.user_emails e
on lower(e.email::text) =
lower(i.email::text)
where i.status in (
'pending', 'accepted'
)
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
);
update public.invitee_links l
set invitee_id = x.user_id,
updated_at = now()
from (
select u.id as user_id,
lower(u.email) as email
from auth.users u
union
select e.user_id,
lower(e.email::text)
from public.user_emails e
) x
where l.inviter_id = auth.uid()
and l.invitee_id is null
and x.email = lower(l.email);
return query
select
l.id,
l.invitee_id,
coalesce(
(
select e.email::text
from public.user_emails e
where e.user_id = l.invitee_id
order by e.is_primary desc
limit 1
),
u.email,
l.email
),
coalesce(p.first_name, ''),
coalesce(p.last_name, ''),
coalesce(p.display_name, ''),
l.invitee_name,
coalesce(
(
select m.role
from public.memberships m
where m.user_id = l.invitee_id
and m.org_id = l.org_id
limit 1
),
l.role
),
case
when exists (
select 1
from public.memberships mm
where mm.user_id = l.invitee_id
and mm.org_id = l.org_id
)
then 'accepted'
when l.invitee_id is not null
and exists (
select 1
from public.invitations i
where i.org_id = l.org_id
and lower(i.email::text) =
lower(l.email)
and i.status = 'pending'
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
)
)
then 'waiting_acceptance'
when l.status = 'accepted'
then 'accepted'
else 'pending'
end,
coalesce(p.blocked, false),
coalesce(
nullif(
(
select string_agg(
distinct o.name, ', '
)
from public.memberships m
join public.organizations o
on o.id = m.org_id
where m.user_id = l.invitee_id
),
''
),
l.org_name
),
l.org_name,
(
select m.id
from public.memberships m
where m.user_id = l.invitee_id
and m.org_id = l.org_id
limit 1
),
l.org_id,
(
select mb.branch_id
from public.memberships m
join public.membership_branches mb
on mb.membership_id = m.id
where m.user_id = l.invitee_id
and m.org_id = l.org_id
limit 1
),
coalesce(
(
select array_agg(
mb.branch_id order by b.name
)
from public.memberships m
join public.membership_branches mb
on mb.membership_id = m.id
join public.branches b
on b.id = mb.branch_id
where m.user_id = l.invitee_id
and m.org_id = l.org_id
),
(
select coalesce(
i.branch_ids,
case
when i.branch_id is not null
then array[i.branch_id]
end
)
from public.invitations i
where i.org_id = l.org_id
and lower(i.email::text) =
lower(l.email)
and i.status = 'pending'
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
)
order by i.expires_at desc
limit 1
)
),
(
select count(*)
from public.invitations i
where i.org_id = l.org_id
and lower(i.email::text) =
lower(l.email)
and i.status = 'pending'
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
)
),
coalesce(
(
select case
when jsonb_typeof(
m.perms -> 'can_invite'
) = 'boolean'
then (
m.perms ->> 'can_invite'
)::boolean
end
from public.memberships m
where m.user_id = l.invitee_id
and m.org_id = l.org_id
limit 1
),
(
select case
when jsonb_typeof(
i.perms -> 'can_invite'
) = 'boolean'
then (
i.perms ->> 'can_invite'
)::boolean
end
from public.invitations i
where i.org_id = l.org_id
and lower(i.email::text) =
lower(l.email)
and i.status = 'pending'
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
)
order by i.expires_at desc
limit 1
)
),
coalesce(
(
select m.pay_settings
from public.memberships m
where m.user_id = l.invitee_id
and m.org_id = l.org_id
limit 1
),
(
select i.pay_settings
from public.invitations i
where i.org_id = l.org_id
and lower(i.email::text) =
lower(l.email)
and i.status = 'pending'
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
)
order by i.expires_at desc
limit 1
)
)
from public.invitee_links l
left join public.profiles p
on p.id = l.invitee_id
left join auth.users u
on u.id = l.invitee_id
where l.inviter_id = auth.uid()
and l.invitee_id is distinct
from auth.uid()
and lower(l.email) <> v_email
and (
l.status in ('pending', 'accepted')
or l.invitee_id is not null
)
order by lower(
coalesce(
p.display_name,
l.invitee_name,
l.email
)
);
end;
$$;
grant execute on function
public.my_all_invitees()
to authenticated;
create or replace function
public.email_has_account(
p_email text
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
select case
when public.is_owner()
or exists (
select 1
from public.memberships m
where m.user_id = auth.uid()
and m.role = 'manager'
)
then
exists (
select 1
from auth.users u
where lower(u.email) =
lower(p_email)
)
or exists (
select 1
from public.user_emails e
where lower(e.email::text) =
lower(p_email)
)
else false
end;
$$;
revoke all on function
public.email_has_account(text)
from public;
grant execute on function
public.email_has_account(text)
to authenticated;

create or replace function
public.ensure_my_invitee_link(
p_invitation uuid
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
v_id uuid;
v_email text := lower(
coalesce(auth.jwt() ->> 'email', '')
);
begin
perform public.sync_invitee_link_org(
i.invited_by,
null,
i.email::text,
coalesce(i.invitee_name, ''),
i.role,
o.name,
i.status,
i.id,
i.org_id
)
from public.invitations i
join public.organizations o
on o.id = i.org_id
where i.id = p_invitation
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
);
select l.id into v_id
from public.invitee_links l
where l.invitation_id = p_invitation
and l.inviter_id = auth.uid()
order by l.updated_at desc
limit 1;
return v_id;
end;
$$;
grant execute on function
public.ensure_my_invitee_link(uuid)
to authenticated;

create or replace function
public.delete_my_invitee_link(
p_link uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
l public.invitee_links%rowtype;
begin
select * into l
from public.invitee_links
where id = p_link
and inviter_id = auth.uid();
if not found then
raise exception 'Not found';
end if;
if l.invitee_id = auth.uid() then
raise exception 'Not allowed';
end if;
if exists (
select 1
from public.profiles p
where p.id = l.invitee_id
and p.platform_owner
) then
raise exception 'Not allowed';
end if;
update public.invitations i
set status = 'cancelled'
where i.invited_by = auth.uid()
and lower(i.email::text) =
lower(l.email)
and i.status in (
'draft', 'pending'
);
delete from public.invitations i
where i.invited_by = auth.uid()
and lower(i.email::text) =
lower(l.email);
delete from public.invitee_links x
where x.inviter_id = auth.uid()
and (
x.id = l.id
or (
l.invitee_id is not null
and x.invitee_id = l.invitee_id
)
or lower(x.email) = lower(l.email)
);
if l.invitee_id is not null then
update public.invitations i
set status = 'cancelled'
where lower(i.email::text) =
lower(l.email)
and i.status in (
'draft', 'pending'
);
delete from auth.users
where id = l.invitee_id;
delete from public.profiles
where id = l.invitee_id;
end if;
end;
$$;
grant execute on function
public.delete_my_invitee_link(uuid)
to authenticated;
alter table public.organizations
add column if not exists
blocked boolean not null
default false;
alter table public.memberships
add column if not exists
status text not null
default 'active';
alter table public.memberships
add column if not exists
invited_by_email text
not null default '';
alter table public.memberships
add column if not exists perms jsonb;
alter table public.memberships
add column if not exists
pay_settings jsonb;
alter table public.invitations
add column if not exists
branch_ids uuid[];
alter table public.invitations
add column if not exists perms jsonb;
alter table public.invitations
add column if not exists
pay_settings jsonb;
alter table public.invitations
add column if not exists
invited_by_email text
not null default '';
alter table public.invitations
add column if not exists
invitee_name text
not null default '';
create table if not exists
public.organization_roles (
id uuid primary key
default gen_random_uuid(),
org_id uuid not null
references public.organizations(id)
on delete cascade,
role_key text not null,
name text not null default '',
rank_level int not null default 9,
can_invite boolean not null
default false,
perms jsonb not null
default '{}'::jsonb,
created_by uuid
references public.profiles(id)
on delete set null,
created_at timestamptz
not null default now(),
updated_at timestamptz
not null default now(),
unique (org_id, role_key)
);
create or replace function
public.valid_org_role(
p_org uuid,
p_role text
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
select p_role in (
'manager',
'assistant_manager',
'sales_manager',
'store_manager',
'supervisor',
'accountant',
'salesperson',
'warehouse_worker',
'driver',
'installer',
'employee'
)
or exists (
select 1
from public.organization_roles r
where r.org_id = p_org
and r.role_key = p_role
);
$$;
revoke all on function
public.valid_org_role(uuid, text)
from public;
grant execute on function
public.valid_org_role(uuid, text)
to authenticated;
create or replace function
public.role_perms_org(
p_org uuid,
p_role text
)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
select case
when p_role = 'manager' then
jsonb_build_object(
'can_invite', true,
'view_members', true,
'view_reports', true,
'edit_records', true,
'delete_records', true,
'manage_branches', true,
'export_payroll', true
)
when p_role = 'assistant_manager' then
jsonb_build_object(
'view_members', true,
'view_reports', true,
'edit_records', true
)
when p_role = 'sales_manager' then
jsonb_build_object(
'can_invite', true,
'view_members', true,
'view_reports', true,
'edit_records', true
)
when p_role = 'store_manager' then
jsonb_build_object(
'view_members', true,
'view_reports', true,
'edit_records', true
)
when p_role = 'supervisor' then
jsonb_build_object(
'view_members', true,
'view_reports', true
)
when p_role = 'accountant' then
jsonb_build_object(
'view_members', true,
'view_reports', true,
'export_payroll', true
)
else coalesce(
(
select coalesce(r.perms, '{}'::jsonb)
|| jsonb_build_object(
'can_invite', r.can_invite
)
from public.organization_roles r
where r.org_id = p_org
and r.role_key = p_role
limit 1
),
'{}'::jsonb
)
end;
$$;
revoke all on function
public.role_perms_org(uuid, text)
from public;
grant execute on function
public.role_perms_org(uuid, text)
to authenticated;
alter table public.memberships
add column if not exists status text
not null default 'active';
with ranked as (
select
id,
first_value(id) over (
partition by org_id, user_id
order by
active desc,
(status = 'active') desc,
(role = 'manager') desc,
id
) as keeper_id,
row_number() over (
partition by org_id, user_id
order by
active desc,
(status = 'active') desc,
(role = 'manager') desc,
id
) as rn
from public.memberships
)
insert into
public.membership_branches (
membership_id,
branch_id
)
select r.keeper_id, mb.branch_id
from ranked r
join public.membership_branches mb
on mb.membership_id = r.id
where r.rn > 1
on conflict do nothing;
with ranked as (
select
id,
row_number() over (
partition by org_id, user_id
order by
active desc,
(status = 'active') desc,
(role = 'manager') desc,
id
) as rn
from public.memberships
)
delete from public.memberships m
using ranked r
where m.id = r.id
and r.rn > 1;
create unique index if not exists
memberships_org_user_uidx
on public.memberships (
org_id,
user_id
);
create or replace function
public.accept_invitation(
p_invitation uuid
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
inv public.invitations%rowtype;
mid uuid;
my_email text;
v_ids uuid[];
v_perms jsonb;
v_role text;
v_inviter uuid;
v_parent text;
v_link uuid;
v_org text;
begin
if auth.uid() is null then
raise exception 'Unavailable';
end if;
select lower(email)
into my_email
from auth.users
where id = auth.uid();
my_email := lower(coalesce(
nullif(my_email, ''),
auth.jwt() ->> 'email',
''
));
select * into inv
from public.invitations
where id = p_invitation
for update;
if not found
or inv.status not in (
'pending', 'accepted'
)
or (
inv.status = 'pending'
and inv.expires_at is not null
and inv.expires_at <= now()
)
or exists (
select 1
from public.organizations o
where o.id = inv.org_id
and coalesce(o.blocked, false)
)
or not (
lower(inv.email::text) = my_email
or exists (
select 1
from public.user_emails e
where e.user_id = auth.uid()
and lower(e.email::text) =
lower(inv.email::text)
)
) then
raise exception 'Unavailable';
end if;
insert into public.profiles (
id,
display_name
)
values (
auth.uid(),
''
)
on conflict (id) do nothing;
insert into public.user_emails (
user_id,
email,
is_primary
)
select
auth.uid(),
my_email::citext,
true
where my_email <> ''
and not exists (
select 1
from public.user_emails e
where lower(e.email::text) =
my_email
)
on conflict do nothing;
v_role := inv.role;
if not public.valid_org_role(
inv.org_id,
v_role
) then
v_role := 'employee';
end if;
v_inviter := inv.invited_by;
if v_inviter is not null
and not exists (
select 1
from public.profiles p
where p.id = v_inviter
) then
v_inviter := null;
end if;
v_parent := lower(coalesce(
nullif(inv.invited_by_email, ''),
''
));
if v_parent = ''
and v_inviter is not null then
select lower(email)
into v_parent
from auth.users
where id = v_inviter;
v_parent := coalesce(v_parent, '');
end if;
select array_agg(b.id)
into v_ids
from public.branches b
where b.org_id = inv.org_id
and b.id = any(coalesce(
inv.branch_ids,
case
when inv.branch_id is not null
then array[inv.branch_id]
else array[]::uuid[]
end
));
v_perms := public.role_perms_org(
inv.org_id,
v_role
);
if v_role = 'manager' then
update public.memberships m
set role = 'assistant_manager',
scope = 'all'
where m.org_id = inv.org_id
and m.role = 'manager'
and m.user_id <> auth.uid()
and not exists (
select 1
from public.profiles p
where p.id = m.user_id
and p.platform_owner
);
update public.organizations
set manager_id = auth.uid()
where id = inv.org_id;
end if;
select m.id into mid
from public.memberships m
where m.org_id = inv.org_id
and m.user_id = auth.uid()
order by
m.active desc,
(m.status = 'active') desc,
(m.role = 'manager') desc,
m.id
limit 1;
if mid is null then
insert into public.memberships (
org_id,
user_id,
role,
scope,
active,
status,
invited_by,
invited_by_email,
supervisor_id,
perms,
pay_settings
)
values (
inv.org_id,
auth.uid(),
v_role,
case
when v_role in (
'manager',
'sales_manager',
'accountant'
)
or coalesce(
(v_perms ->> 'view_members')::boolean,
false
)
or coalesce(
(v_perms ->> 'view_reports')::boolean,
false
)
or coalesce(
(
v_perms ->> 'export_payroll'
)::boolean,
false
)
then 'all'
when v_ids is not null then 'branch'
else 'self'
end,
true,
'active',
v_inviter,
v_parent,
case
when v_role = 'manager' then null
else v_inviter
end,
inv.perms,
inv.pay_settings
)
returning id into mid;
else
update public.memberships
set role = v_role,
scope = case
when v_role in (
'manager',
'sales_manager',
'accountant'
)
or coalesce(
(v_perms ->> 'view_members')::boolean,
false
)
or coalesce(
(v_perms ->> 'view_reports')::boolean,
false
)
or coalesce(
(
v_perms ->> 'export_payroll'
)::boolean,
false
)
then 'all'
when v_ids is not null then 'branch'
else 'self'
end,
active = true,
status = 'active',
invited_by = coalesce(
v_inviter,
invited_by
),
invited_by_email = case
when v_parent <> ''
then v_parent
else invited_by_email
end,
supervisor_id = case
when v_role = 'manager' then null
else v_inviter
end,
perms = coalesce(
inv.perms,
perms
),
pay_settings = coalesce(
inv.pay_settings,
pay_settings
)
where id = mid;
delete from public.memberships
where org_id = inv.org_id
and user_id = auth.uid()
and id <> mid;
end if;
delete from public.membership_branches
where membership_id = mid;
if v_ids is not null then
insert into
public.membership_branches (
membership_id,
branch_id
)
select mid, x
from unnest(v_ids) x
on conflict do nothing;
end if;
select o.name into v_org
from public.organizations o
where o.id = inv.org_id;
select l.id into v_link
from public.invitee_links l
where lower(l.email) =
lower(inv.email::text)
and (
l.org_id = inv.org_id
or l.org_id is null
)
order by
case
when l.invitation_id = inv.id
then 0
when l.inviter_id = v_inviter
then 1
when lower(l.inviter_email) =
v_parent
and v_parent <> ''
then 2
when l.org_id = inv.org_id
then 3
else 4
end,
l.updated_at desc
limit 1;
delete from public.invitee_links l
where lower(l.email) =
lower(inv.email::text)
and l.org_id = inv.org_id
and (
v_link is null
or l.id <> v_link
);
if v_link is null then
insert into public.invitee_links (
inviter_id,
inviter_email,
invitee_id,
email,
invitee_name,
role,
org_name,
org_id,
status,
invitation_id
)
values (
v_inviter,
v_parent,
auth.uid(),
lower(inv.email::text),
coalesce(inv.invitee_name, ''),
v_role,
coalesce(v_org, ''),
inv.org_id,
'accepted',
inv.id
)
returning id into v_link;
else
update public.invitee_links
set inviter_id = coalesce(
v_inviter,
inviter_id
),
inviter_email = case
when v_parent <> ''
then v_parent
else inviter_email
end,
invitee_id = auth.uid(),
email = lower(inv.email::text),
invitee_name = case
when coalesce(
inv.invitee_name, ''
) <> ''
then inv.invitee_name
else invitee_name
end,
role = v_role,
org_name = coalesce(v_org, org_name),
org_id = inv.org_id,
status = 'accepted',
invitation_id = inv.id,
updated_at = now()
where id = v_link;
end if;
update public.invitations
set status = 'accepted',
invited_by = coalesce(
v_inviter,
invited_by
),
invited_by_email = case
when v_parent <> ''
then v_parent
else invited_by_email
end
where id = inv.id;
begin
perform
public.claim_my_invitee_links();
exception
when others then
null;
end;
return inv.org_id;
end;
$$;
revoke all on function
public.accept_invitation(uuid)
from public;
grant execute on function
public.accept_invitation(uuid)
to authenticated;
commit;
begin;
alter table public.invitee_links
add column if not exists
inviter_email text
not null default '';
alter table public.invitee_links
add column if not exists org_id uuid
references public.organizations(id)
on delete set null;
alter table public.invitee_links
add column if not exists
invitation_id uuid
references public.invitations(id)
on delete set null;
drop index if exists
public.invitee_links_email_key;
drop index if exists
public.invitee_links_user_key;
create or replace function
public.sync_invitee_link(
p_inviter uuid,
p_invitee uuid,
p_email text,
p_name text,
p_role text,
p_org text,
p_status text,
p_invitation uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
v_target_org_id uuid;
begin
select i.org_id into v_org_id
from public.invitations i
where i.id = p_invitation;
if v_org_id is null
and p_invitee is not null then
select m.org_id into v_org_id
from public.memberships m
join public.organizations o
on o.id = m.org_id
where m.user_id = p_invitee
and m.invited_by = p_inviter
order by
case
when coalesce(p_org, '') <> ''
and o.name = p_org then 0
else 1
end,
case
when coalesce(p_role, '') <> ''
and m.role = p_role then 0
else 1
end,
m.id desc
limit 1;
end if;
perform public.sync_invitee_link_org(
p_inviter,
p_invitee,
p_email,
p_name,
p_role,
p_org,
p_status,
p_invitation,
v_org_id
);
end;
$$;
revoke all on function
public.sync_invitee_link(
uuid, uuid, text, text,
text, text, text, uuid
)
from public, anon, authenticated;
create or replace function
public.membership_link_sync()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
v_org text;
v_email text;
v_name text;
begin
if new.invited_by is null then
return new;
end if;
if coalesce(
new.invited_by_email, ''
) = '' then
select lower(email)
into new.invited_by_email
from auth.users
where id = new.invited_by;
new.invited_by_email :=
coalesce(new.invited_by_email, '');
end if;
select o.name into v_org
from public.organizations o
where o.id = new.org_id;
select lower(u.email) into v_email
from auth.users u
where u.id = new.user_id;
select btrim(
coalesce(p.first_name, '') ||
' ' ||
coalesce(p.last_name, '')
)
into v_name
from public.profiles p
where p.id = new.user_id;
perform public.sync_invitee_link_org(
new.invited_by,
new.user_id,
v_email,
v_name,
new.role,
v_org,
'accepted',
null,
new.org_id
);
return new;
end;
$$;
drop trigger if exists
membership_link_sync
on public.memberships;
create trigger membership_link_sync
before insert or update of
invited_by, invited_by_email,
user_id, role, org_id
on public.memberships
for each row
execute function
public.membership_link_sync();
commit;

begin;
delete from
public.membership_branches mb
using public.memberships m,
public.profiles p
where mb.membership_id = m.id
and p.id = m.user_id
and coalesce(p.platform_owner, false);
delete from public.memberships m
using public.profiles p
where p.id = m.user_id
and coalesce(p.platform_owner, false);
delete from public.invitee_links l
using public.profiles p
where p.id = l.invitee_id
and coalesce(p.platform_owner, false);
update public.organizations o
set manager_id = null
from public.profiles p
where p.id = o.manager_id
and coalesce(p.platform_owner, false);
update public.invitations i
set status = 'cancelled'
where i.status in ('draft', 'pending')
and exists (
select 1
from public.profiles p
join public.user_emails e
on e.user_id = p.id
where coalesce(
p.platform_owner, false)
and lower(e.email::text) =
lower(i.email::text)
);
create or replace function
public.guard_pm_membership()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
if exists (
select 1 from public.profiles p
where p.id = new.user_id
and coalesce(p.platform_owner, false)
) then
raise exception
'Program manager is not a member';
end if;
return new;
end;
$$;
drop trigger if exists
guard_pm_membership
on public.memberships;
create trigger
guard_pm_membership
before insert or update of user_id
on public.memberships
for each row execute function
public.guard_pm_membership();
create or replace function
public.guard_pm_org_manager()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
if new.manager_id is not null
and exists (
select 1 from public.profiles p
where p.id = new.manager_id
and coalesce(p.platform_owner, false)
) then
new.manager_id := null;
end if;
return new;
end;
$$;
drop trigger if exists
guard_pm_org_manager
on public.organizations;
create trigger
guard_pm_org_manager
before insert or update of manager_id
on public.organizations
for each row execute function
public.guard_pm_org_manager();
commit;

begin;
drop function if exists
public.org_members_below(uuid);
create function
public.org_members_below(p_org uuid)
returns table (
  membership_id uuid,
  user_id uuid,
  name text,
  email text,
  role text,
  branch_names text,
  inviter_name text,
  inviter_email text,
  status text,
  first_name text,
  last_name text,
  blocked boolean,
  branch_id uuid,
  branch_ids uuid[],
  membership_org_id uuid,
  can_invite_override boolean,
  pay_settings jsonb
)
language sql
stable
security definer
set search_path = public
as $$
  with recursive me as (
    select auth.uid() as uid,
           lower(coalesce(
             (select e.email from
public.user_emails e
              where e.user_id =
auth.uid()
              order by e.is_primary
desc limit 1),
             (select u.email from
auth.users u
              where u.id =
auth.uid()), '')) as email,
           public.is_owner() as
is_owner,
           public.my_role(p_org) as
my_role
  ),
  visible as (
    select m.id, m.user_id,
           lower(coalesce(
             (select e.email from
public.user_emails e
              where e.user_id =
m.user_id
              order by e.is_primary
desc limit 1),
             (select u.email from
auth.users u
              where u.id = m.user_id),
'')) as email
    from public.memberships m, me
    where m.org_id = p_org and
m.active
      and m.user_id <> me.uid
      and not exists (
        select 1 from public.profiles
pp
        where pp.id = m.user_id
          and
coalesce(pp.platform_owner, false)
      )
      and (
        me.is_owner or me.my_role =
'manager'
        or m.invited_by = me.uid
        or (me.email <> '' and
lower(m.invited_by_email) = me.email)
      )
    union
    select c.id, c.user_id,
           lower(coalesce(
             (select e.email from
public.user_emails e
              where e.user_id =
c.user_id
              order by e.is_primary
desc limit 1),
             (select u.email from
auth.users u
              where u.id = c.user_id),
''))
    from public.memberships c
    join visible v
      on c.invited_by = v.user_id
      or (v.email <> '' and
lower(c.invited_by_email) = v.email)
    where c.org_id = p_org and
c.active
      and not exists (
        select 1 from public.profiles
pp
        where pp.id = c.user_id
          and
coalesce(pp.platform_owner, false)
      )
  )
  select
    m.id,
    m.user_id,

coalesce(nullif(trim(concat_ws(' ',
pr.first_name, pr.last_name)), ''),
             pr.display_name, ''),
    coalesce(
      (select e.email from
public.user_emails e
       where e.user_id = m.user_id
       order by e.is_primary desc
limit 1),
      (select u.email from auth.users
u where u.id = m.user_id), ''),
    m.role,
    coalesce((select
string_agg(b.name, ', ' order by
b.name)
              from
public.membership_branches mb
              join public.branches b
on b.id = mb.branch_id
              where mb.membership_id =
m.id), ''),

coalesce(nullif(trim(concat_ws(' ',
ip.first_name, ip.last_name)), ''),
             ip.display_name, ''),

coalesce(nullif(m.invited_by_email,
''),
      (select e.email from
public.user_emails e
       where e.user_id = m.invited_by
       order by e.is_primary desc
limit 1),
      (select u.email from auth.users
u where u.id = m.invited_by), ''),
    coalesce(m.status, 'active'),
    coalesce(pr.first_name, ''),
    coalesce(pr.last_name, ''),
    coalesce(pr.blocked, false),
    (select mb.branch_id from
public.membership_branches mb
     where mb.membership_id = m.id
limit 1),
    (select array_agg(mb.branch_id
order by b.name)
     from public.membership_branches
mb
     join public.branches b on b.id =
mb.branch_id
     where mb.membership_id = m.id),
    m.org_id,
    case when jsonb_typeof(m.perms ->
'can_invite') = 'boolean'
      then (m.perms ->>
'can_invite')::boolean end,
    m.pay_settings
  from public.memberships m
  join visible v on v.id = m.id
  left join public.profiles pr on
pr.id = m.user_id
  left join public.profiles ip on
ip.id = m.invited_by
  where m.org_id = p_org and m.active
    and not
coalesce(pr.platform_owner, false)
  order by public.role_rank(m.role),
3, 4;
$$;
revoke all on function
public.org_members_below(uuid) from
public;
grant execute on function
public.org_members_below(uuid) to
authenticated;
commit;
begin;
create or replace function
public.guard_pending_invitation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
if tg_op = 'DELETE' then
if old.status = 'pending'
and old.expires_at > now()
and exists (
select 1
from public.organizations o
where o.id = old.org_id
) then
return null;
end if;
return old;
end if;
if old.status = 'pending'
and new.status = 'draft'
and coalesce(
current_setting(
'app.delete_to_draft',
true
),
''
) = 'on' then
return new;
end if;
if old.status = 'pending'
and new.status not in (
'pending',
'accepted',
'cancelled',
'expired'
) then
new.status := 'pending';
end if;
return new;
end;
$$;
drop trigger if exists
guard_pending_invitation
on public.invitations;
create trigger
guard_pending_invitation
before delete or update of status
on public.invitations
for each row
execute function
public.guard_pending_invitation();
create or replace function
public.delete_my_invitee_link(
p_link uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
l public.invitee_links%rowtype;
begin
select * into l
from public.invitee_links
where id = p_link
and inviter_id = auth.uid();
if not found then
raise exception 'Not found';
end if;
if l.invitee_id = auth.uid() then
raise exception 'Not allowed';
end if;
if exists (
select 1
from public.profiles p
where p.id = l.invitee_id
and p.platform_owner
) then
raise exception 'Not allowed';
end if;
perform set_config(
'app.delete_to_draft',
'on',
true
);
update public.invitations i
set status = 'draft'
where lower(i.email::text) =
lower(l.email)
and i.status = 'pending';
delete from public.invitee_links x
where x.inviter_id = auth.uid()
and (
x.id = l.id
or (
l.invitee_id is not null
and x.invitee_id = l.invitee_id
)
or lower(x.email) = lower(l.email)
);
if l.invitee_id is not null then
delete from auth.users
where id = l.invitee_id;
delete from public.profiles
where id = l.invitee_id;
end if;
end;
$$;
grant execute on function
public.delete_my_invitee_link(uuid)
to authenticated;
create or replace function
public.delete_descendant_user(
p_membership uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
m public.memberships%rowtype;
v_email text;
begin
if not public.can_manage_descendant(
p_membership
) then
raise exception 'Not allowed';
end if;
select * into m
from public.memberships
where id = p_membership;
select lower(email) into v_email
from auth.users
where id = m.user_id;
perform set_config(
'app.delete_to_draft',
'on',
true
);
update public.invitations
set status = 'draft'
where lower(email::text) = v_email
and status = 'pending';
delete from public.invitee_links
where org_id = m.org_id
and (
invitee_id = m.user_id
or lower(email) = v_email
);
delete from auth.users
where id = m.user_id;
delete from public.profiles
where id = m.user_id;
end;
$$;
revoke all on function
public.delete_descendant_user(uuid)
from public;
grant execute on function
public.delete_descendant_user(uuid)
to authenticated;
select set_config(
'app.delete_to_draft',
'on',
true
);
update public.invitations i
set status = 'draft'
where i.status = 'pending'
and not exists (
select 1
from auth.users u
where lower(u.email) =
lower(i.email::text)
);
commit;
begin;
alter table public.memberships
add column if not exists perms jsonb;
alter table public.invitations
add column if not exists perms jsonb;
create or replace function
public.role_perms_org(
p_org uuid,
p_role text
)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
select case
when p_role = 'manager' then
jsonb_build_object(
'can_invite', true,
'manage_access', true,
'view_members', true,
'view_reports', true,
'edit_records', true,
'delete_records', true,
'manage_branches', true,
'export_payroll', true
)
when p_role = 'assistant_manager' then
jsonb_build_object(
'view_members', true,
'view_reports', true,
'edit_records', true
)
when p_role = 'sales_manager' then
jsonb_build_object(
'can_invite', true,
'view_members', true,
'view_reports', true,
'edit_records', true
)
when p_role = 'store_manager' then
jsonb_build_object(
'view_members', true,
'view_reports', true,
'edit_records', true
)
when p_role = 'supervisor' then
jsonb_build_object(
'view_members', true,
'view_reports', true
)
when p_role = 'accountant' then
jsonb_build_object(
'view_members', true,
'view_reports', true,
'export_payroll', true
)
else coalesce(
(
select coalesce(r.perms, '{}'::jsonb)
|| jsonb_build_object(
'can_invite', r.can_invite
)
from public.organization_roles r
where r.org_id = p_org
and r.role_key = p_role
limit 1
),
'{}'::jsonb
)
end;
$$;
revoke all on function
public.role_perms_org(uuid, text)
from public;
grant execute on function
public.role_perms_org(uuid, text)
to authenticated;
create or replace function
public.can_manage_access_member(
p_org uuid,
p_user uuid
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
select coalesce((
select case
when m.role = 'manager' then true
when jsonb_typeof(
m.perms -> 'manage_access'
) = 'boolean'
then (
m.perms ->> 'manage_access'
)::boolean
else coalesce((
public.role_perms_org(p_org, m.role)
->> 'manage_access'
)::boolean, false)
end
from public.memberships m
where m.org_id = p_org
and m.user_id = p_user
and m.active
limit 1), false);
$$;
revoke all on function
public.can_manage_access_member(
uuid, uuid)
from public;
grant execute on function
public.can_manage_access_member(
uuid, uuid)
to authenticated;
create or replace function
public.set_member_permissions(
p_membership uuid,
p_can_invite boolean,
p_manage_access boolean,
p_manage_access_set boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
m public.memberships%rowtype;
new_perms jsonb;
begin
select * into m
from public.memberships
where id = p_membership
and active;
if not found then
raise exception 'Not found';
end if;
if m.user_id = auth.uid() then
raise exception 'Not allowed';
end if;
if not (
public.is_owner()
or public.my_role(m.org_id) =
'manager'
or public.can_manage_access_member(
m.org_id, auth.uid())
) then
raise exception 'Not allowed';
end if;
if coalesce(p_manage_access_set,
false)
and not (
public.is_owner()
or public.my_role(m.org_id) =
'manager'
) then
raise exception 'Not allowed';
end if;
new_perms := coalesce(m.perms,
'{}'::jsonb);
if p_can_invite is null then
new_perms := new_perms - 'can_invite';
else
new_perms := new_perms
|| jsonb_build_object(
'can_invite', p_can_invite);
end if;
if coalesce(p_manage_access_set,
false) then
if p_manage_access is null then
new_perms := new_perms -
'manage_access';
else
new_perms := new_perms
|| jsonb_build_object(
'manage_access', p_manage_access);
end if;
end if;
update public.memberships
set perms = nullif(new_perms,
'{}'::jsonb)
where id = p_membership;
end;
$$;
revoke all on function
public.set_member_permissions(
uuid, boolean, boolean, boolean)
from public;
grant execute on function
public.set_member_permissions(
uuid, boolean, boolean, boolean)
to authenticated;
create or replace function
public.set_effective_invite_roles(
p_org uuid,
p_roles jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
v_manager uuid;
v_target uuid;
begin
if not (
public.is_owner()
or public.my_role(p_org) = 'manager'
or public.can_manage_access_member(
p_org, auth.uid())
) then
raise exception 'Not allowed';
end if;
select m.user_id into v_manager
from public.memberships m
where m.org_id = p_org
and m.role = 'manager'
and m.active
limit 1;
v_target := coalesce(v_manager,
auth.uid());
insert into public.user_settings
(user_id, org_id, settings)
values (
v_target,
p_org,
jsonb_build_object(
'inviteRoles',
coalesce(p_roles, '{}'::jsonb))
)
on conflict (user_id, org_id) do
update
set settings =
public.user_settings.settings
|| jsonb_build_object(
'inviteRoles',
coalesce(p_roles, '{}'::jsonb)),
updated_at = now();
if v_manager is null then
update public.organizations
set payroll_rules =
coalesce(payroll_rules, '{}'::jsonb)
|| jsonb_build_object(
'inviteRoles',
coalesce(p_roles, '{}'::jsonb))
where id = p_org;
end if;
return public.effective_invite_roles(
p_org);
end;
$$;
revoke all on function
public.set_effective_invite_roles(
uuid, jsonb)
from public;
grant execute on function
public.set_effective_invite_roles(
uuid, jsonb)
to authenticated;
drop policy if exists
organization_roles_write
on public.organization_roles;
create policy organization_roles_write
on public.organization_roles
for all
using (
public.is_owner()
or public.my_role(org_id) = 'manager'
or public.can_manage_access_member(
org_id, auth.uid())
)
with check (
public.is_owner()
or public.my_role(org_id) = 'manager'
or public.can_manage_access_member(
org_id, auth.uid())
);
drop function if exists
public.org_members_below(uuid);
create function
public.org_members_below(p_org uuid)
returns table (
membership_id uuid,
user_id uuid,
name text,
email text,
role text,
branch_names text,
inviter_name text,
inviter_email text,
status text,
first_name text,
last_name text,
blocked boolean,
branch_id uuid,
branch_ids uuid[],
membership_org_id uuid,
can_invite_override boolean,
manage_access_override boolean,
pay_settings jsonb
)
language sql
stable
security definer
set search_path = public
as $$
with recursive me as (
select auth.uid() as uid,
lower(coalesce(
(select e.email from
public.user_emails e
where e.user_id = auth.uid()
order by e.is_primary desc
limit 1),
(select u.email from auth.users u
where u.id = auth.uid()), '')) as
email,
public.is_owner() as is_owner,
public.my_role(p_org) as my_role,
public.can_manage_access_member(
p_org, auth.uid()) as manage_access
),
visible as (
select m.id, m.user_id,
lower(coalesce(
(select e.email from
public.user_emails e
where e.user_id = m.user_id
order by e.is_primary desc
limit 1),
(select u.email from auth.users u
where u.id = m.user_id), '')) as email
from public.memberships m, me
where m.org_id = p_org and m.active
and m.user_id <> me.uid
and not exists (
select 1 from public.profiles pp
where pp.id = m.user_id
and coalesce(pp.platform_owner, false)
)
and (
me.is_owner
or me.my_role = 'manager'
or me.manage_access
or m.invited_by = me.uid
or (me.email <> ''
and lower(m.invited_by_email) =
me.email)
)
union
select c.id, c.user_id,
lower(coalesce(
(select e.email from
public.user_emails e
where e.user_id = c.user_id
order by e.is_primary desc
limit 1),
(select u.email from auth.users u
where u.id = c.user_id), ''))
from public.memberships c
join visible v
on c.invited_by = v.user_id
or (v.email <> ''
and lower(c.invited_by_email) =
v.email)
where c.org_id = p_org and c.active
and not exists (
select 1 from public.profiles pp
where pp.id = c.user_id
and coalesce(pp.platform_owner, false)
)
)
select
m.id,
m.user_id,
coalesce(nullif(trim(concat_ws(' ',
pr.first_name, pr.last_name)), ''),
pr.display_name, ''),
coalesce(
(select e.email from
public.user_emails e
where e.user_id = m.user_id
order by e.is_primary desc limit 1),
(select u.email from auth.users u
where u.id = m.user_id), ''),
m.role,
coalesce((select string_agg(
b.name, ', ' order by b.name)
from public.membership_branches mb
join public.branches b
on b.id = mb.branch_id
where mb.membership_id = m.id), ''),
coalesce(nullif(trim(concat_ws(' ',
ip.first_name, ip.last_name)), ''),
ip.display_name, ''),
coalesce(nullif(m.invited_by_email,
''),
(select e.email from
public.user_emails e
where e.user_id = m.invited_by
order by e.is_primary desc limit 1),
(select u.email from auth.users u
where u.id = m.invited_by), ''),
coalesce(m.status, 'active'),
coalesce(pr.first_name, ''),
coalesce(pr.last_name, ''),
coalesce(pr.blocked, false),
(select mb.branch_id
from public.membership_branches mb
where mb.membership_id = m.id
limit 1),
(select array_agg(mb.branch_id
order by b.name)
from public.membership_branches mb
join public.branches b
on b.id = mb.branch_id
where mb.membership_id = m.id),
m.org_id,
case when jsonb_typeof(
m.perms -> 'can_invite') = 'boolean'
then (m.perms ->>
'can_invite')::boolean
end,
case when jsonb_typeof(
m.perms -> 'manage_access') =
'boolean'
then (m.perms ->>
'manage_access')::boolean
end,
m.pay_settings
from public.memberships m
join visible v on v.id = m.id
left join public.profiles pr
on pr.id = m.user_id
left join public.profiles ip
on ip.id = m.invited_by
where m.org_id = p_org and m.active
and not coalesce(pr.platform_owner,
false)
order by public.role_rank(m.role), 3,
4;
$$;
revoke all on function
public.org_members_below(uuid)
from public;
grant execute on function
public.org_members_below(uuid)
to authenticated;
commit;

begin;
create table if not exists
public.organization_roles (
id uuid primary key
default gen_random_uuid(),
org_id uuid not null
references public.organizations(id)
on delete cascade,
name text not null,
rank_level int not null default 10,
perms jsonb not null
default '{}'::jsonb,
created_by uuid
references public.profiles(id)
on delete set null,
created_at timestamptz
not null default now(),
unique (org_id, name)
);
alter table public.organization_roles
enable row level security;
create or replace function
public.role_rank(p_role text)
returns int
language sql
immutable
as $$
select case p_role
when 'manager' then 0
when 'assistant_manager' then 1
when 'sales_manager' then 2
when 'store_manager' then 3
when 'supervisor' then 4
when 'accountant' then 5
when 'salesperson' then 6
when 'warehouse_worker' then 7
when 'driver' then 8
when 'installer' then 9
else 10 end;
$$;
create or replace function
public.role_rank_org(
p_org uuid, p_role text)
returns int
language sql
stable
security definer
set search_path = public
as $$
select coalesce(
(select r.rank_level
from public.organization_roles r
where r.org_id = p_org
and r.name = p_role),
public.role_rank(p_role));
$$;
create or replace function
public.role_perms_org(
p_org uuid, p_role text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
select case p_role
when 'manager' then
'{"can_invite":true,
"manage_access":true,
"edit_financial_settings":true,
"view_members":true,
"view_reports":true,
"edit_records":true,
"delete_records":true,
"manage_branches":true,
"export_payroll":true}'::jsonb
when 'assistant_manager' then
'{"can_invite":false,
"manage_access":false,
"edit_financial_settings":false,
"view_members":true,
"view_reports":true,
"edit_records":true,
"delete_records":false,
"manage_branches":false,
"export_payroll":false}'::jsonb
when 'sales_manager' then
'{"can_invite":true,
"manage_access":false,
"edit_financial_settings":false,
"view_members":true,
"view_reports":true,
"edit_records":true,
"delete_records":false,
"manage_branches":false,
"export_payroll":false}'::jsonb
when 'store_manager' then
'{"can_invite":false,
"manage_access":false,
"edit_financial_settings":false,
"view_members":true,
"view_reports":true,
"edit_records":true,
"delete_records":false,
"manage_branches":false,
"export_payroll":false}'::jsonb
when 'supervisor' then
'{"can_invite":false,
"manage_access":false,
"edit_financial_settings":false,
"view_members":true,
"view_reports":true,
"edit_records":false,
"delete_records":false,
"manage_branches":false,
"export_payroll":false}'::jsonb
when 'accountant' then
'{"can_invite":false,
"manage_access":false,
"edit_financial_settings":false,
"view_members":true,
"view_reports":true,
"edit_records":false,
"delete_records":false,
"manage_branches":false,
"export_payroll":true}'::jsonb
else coalesce(
(select r.perms
from public.organization_roles r
where r.org_id = p_org
and r.name = p_role),
'{"can_invite":false,
"manage_access":false,
"edit_financial_settings":false,
"view_members":false,
"view_reports":false,
"edit_records":false,
"delete_records":false,
"manage_branches":false,
"export_payroll":false}'::jsonb)
end;
$$;
create or replace function
public.has_financial_permission(
p_org uuid, p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
select coalesce((
select case
when m.role = 'manager' then true
when jsonb_typeof(
m.perms ->
'edit_financial_settings') =
'boolean'
then (m.perms ->>
'edit_financial_settings')::boolean
else coalesce(
(public.role_perms_org(
p_org, m.role) ->>
'edit_financial_settings')::boolean,
false)
end
from public.memberships m
where m.org_id = p_org
and m.user_id = p_user
and m.active
limit 1), false);
$$;
create or replace function
public.is_ancestor_of(
p_org uuid,
p_ancestor uuid,
p_descendant uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
with recursive up as (
select m.invited_by,
lower(coalesce(
m.invited_by_email, '')) as email
from public.memberships m
where m.org_id = p_org
and m.user_id = p_descendant
and m.active
union all
select p.invited_by,
lower(coalesce(
p.invited_by_email, ''))
from public.memberships p
join up
on p.org_id = p_org
and p.active
and (
p.user_id = up.invited_by
or (up.email <> ''
and exists (
select 1
from public.user_emails e
where e.user_id = p.user_id
and lower(e.email) = up.email))
or (up.email <> ''
and exists (
select 1
from auth.users u
where u.id = p.user_id
and lower(u.email) = up.email))
)
)
select exists (
select 1 from up
where invited_by = p_ancestor
or (email <> ''
and exists (
select 1
from public.user_emails e
where e.user_id = p_ancestor
and lower(e.email) = up.email))
or (email <> ''
and exists (
select 1
from auth.users u
where u.id = p_ancestor
and lower(u.email) = up.email))
);
$$;
create or replace function
public.can_edit_financial_member(
p_membership uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
me uuid := auth.uid();
target record;
caller record;
begin
if me is null
or public.is_owner() then
return false;
end if;
select m.*
into target
from public.memberships m
where m.id = p_membership
and m.active;
if not found then
return false;
end if;
if exists (
select 1
from public.profiles p
where p.id = target.user_id
and coalesce(
p.platform_owner, false)
) then
return false;
end if;
select m.*
into caller
from public.memberships m
where m.org_id = target.org_id
and m.user_id = me
and m.active;
if not found then
return false;
end if;
if caller.role = 'manager' then
return true;
end if;
if target.user_id = me then
return public.
has_financial_permission(
target.org_id, me);
end if;
if public.role_rank_org(
target.org_id, target.role) <
public.role_rank_org(
target.org_id, caller.role) then
return false;
end if;
if exists (
select 1
from public.invitee_links l
where l.org_id = target.org_id
and l.inviter_id = me
and l.invitee_id = target.user_id
) then
return true;
end if;
if public.is_ancestor_of(
target.org_id, me,
target.user_id) then
return true;
end if;
return public.
has_financial_permission(
target.org_id, me)
and public.role_rank_org(
target.org_id, target.role) >
public.role_rank_org(
target.org_id, caller.role);
end;
$$;
create or replace function
public.can_edit_financial_invitee(
p_org uuid,
p_invitee uuid,
p_role text)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
me uuid := auth.uid();
caller record;
target_id uuid;
begin
if me is null
or public.is_owner() then
return false;
end if;
if p_invitee is not null then
select m.id
into target_id
from public.memberships m
where m.org_id = p_org
and m.user_id = p_invitee
and m.active
limit 1;
if target_id is not null then
return public.
can_edit_financial_member(
target_id);
end if;
end if;
select m.*
into caller
from public.memberships m
where m.org_id = p_org
and m.user_id = me
and m.active;
if not found then
return false;
end if;
if caller.role = 'manager' then
return true;
end if;
if public.role_rank_org(
p_org, p_role) <
public.role_rank_org(
p_org, caller.role) then
return false;
end if;
return true;
end;
$$;
drop function if exists
public.financial_members(uuid);
create function
public.financial_members(p_org uuid)
returns table (
membership_id uuid,
user_id uuid,
name text,
email text,
role text,
membership_org_id uuid,
inviter_name text,
inviter_email text,
edit_financial_override boolean,
can_edit_financial boolean,
is_self boolean,
pay_settings jsonb
)
language sql
stable
security definer
set search_path = public
as $$
select
m.id,
m.user_id,
coalesce(nullif(trim(concat_ws(' ',
pr.first_name, pr.last_name)), ''),
pr.display_name, ''),
coalesce(
(select e.email
from public.user_emails e
where e.user_id = m.user_id
order by e.is_primary desc
limit 1),
(select u.email
from auth.users u
where u.id = m.user_id), ''),
m.role,
m.org_id,
coalesce(nullif(trim(concat_ws(' ',
ip.first_name, ip.last_name)), ''),
ip.display_name, ''),
coalesce(nullif(
m.invited_by_email, ''),
(select e.email
from public.user_emails e
where e.user_id = m.invited_by
order by e.is_primary desc
limit 1),
(select u.email
from auth.users u
where u.id = m.invited_by), ''),
case when jsonb_typeof(
m.perms ->
'edit_financial_settings') =
'boolean'
then (m.perms ->>
'edit_financial_settings')::boolean
end,
public.
can_edit_financial_member(m.id),
m.user_id = auth.uid(),
case when
public.can_edit_financial_member(m.id)
then m.pay_settings end
from public.memberships m
left join public.profiles pr
on pr.id = m.user_id
left join public.profiles ip
on ip.id = m.invited_by
where m.org_id = p_org
and m.active
and not public.is_owner()
and not coalesce(
pr.platform_owner, false)
and (
m.user_id = auth.uid()
or public.
can_edit_financial_member(m.id)
)
and (
public.my_role(p_org) = 'manager'
or public.has_financial_permission(
p_org, auth.uid())
or m.user_id = auth.uid()
)
order by
(m.user_id = auth.uid()) desc,
public.role_rank_org(p_org, m.role),
3, 4;
$$;
revoke all on function
public.financial_members(uuid)
from public;
grant execute on function
public.financial_members(uuid)
to authenticated;
create or replace function
public.
set_member_financial_permission(
p_membership uuid,
p_edit_financial boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
target record;
begin
select m.*
into target
from public.memberships m
where m.id = p_membership
and m.active;
if not found then
raise exception 'not allowed';
end if;
if public.is_owner()
or public.my_role(target.org_id) <>
'manager'
or target.user_id = auth.uid()
or target.role = 'manager'
or exists (
select 1
from public.profiles p
where p.id = target.user_id
and coalesce(
p.platform_owner, false)
) then
raise exception 'not allowed';
end if;
update public.memberships
set perms = case
when p_edit_financial is null
then coalesce(perms, '{}'::jsonb)
- 'edit_financial_settings'
else coalesce(perms, '{}'::jsonb) ||
jsonb_build_object(
'edit_financial_settings',
p_edit_financial)
end
where id = p_membership;
end;
$$;
revoke all on function
public.
set_member_financial_permission(
uuid, boolean)
from public;
grant execute on function
public.
set_member_financial_permission(
uuid, boolean)
to authenticated;
create or replace function
public.set_member_pay_settings(
p_membership uuid,
p_link uuid,
p_pay jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
link record;
target_id uuid;
begin
if p_pay is not null
and jsonb_typeof(p_pay) <>
'object' then
raise exception 'not allowed';
end if;
if p_membership is not null then
if not public.
can_edit_financial_member(
p_membership) then
raise exception 'not allowed';
end if;
update public.memberships m
set pay_settings = p_pay
where id = p_membership;
return;
end if;
if p_link is null then
raise exception 'not allowed';
end if;
select l.*
into link
from public.invitee_links l
where l.id = p_link;
if not found
or link.inviter_id <> auth.uid()
or public.is_owner() then
raise exception 'not allowed';
end if;
if link.invitee_id is not null then
select m.id
into target_id
from public.memberships m
where m.org_id = link.org_id
and m.user_id = link.invitee_id
and m.active
limit 1;
end if;
if target_id is not null then
if not public.
can_edit_financial_member(
target_id) then
raise exception 'not allowed';
end if;
else
if not public.
can_edit_financial_invitee(
link.org_id,
link.invitee_id,
link.role) then
raise exception 'not allowed';
end if;
end if;
update public.invitations
set pay_settings = p_pay
where org_id = link.org_id
and lower(email) = lower(link.email)
and status in (
'draft', 'pending');
if target_id is not null then
update public.memberships m
set pay_settings = p_pay
where id = target_id;
end if;
end;
$$;
revoke all on function
public.set_member_pay_settings(
uuid, uuid, jsonb)
from public;
grant execute on function
public.set_member_pay_settings(
uuid, uuid, jsonb)
to authenticated;
create or replace function
public.guard_member_pay_settings()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
if new.pay_settings is distinct from
old.pay_settings
and auth.uid() is not null
and not public.
can_edit_financial_member(
old.id) then
new.pay_settings := old.pay_settings;
end if;
return new;
end;
$$;
drop trigger if exists
memberships_guard_pay
on public.memberships;
create trigger memberships_guard_pay
before update of pay_settings
on public.memberships
for each row
execute function
public.guard_member_pay_settings();
create or replace function
public.guard_user_pay_settings()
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
and (
public.my_role(
target_org_id) = 'manager'
or public.has_financial_permission(
target_org_id, new.user_id)
) then
update public.memberships m
set pay_settings =
coalesce(
new.settings -> 'personalSettings',
'{}'::jsonb)
where m.user_id = new.user_id
and m.org_id = target_org_id
and m.active;
return new;
end if;
new.settings := jsonb_set(
coalesce(new.settings, '{}'::jsonb),
'{personalSettings}',
coalesce(
new.settings -> 'personalSettings',
'{}'::jsonb) ||
jsonb_build_object(
'rate', pay -> 'rate',
'percent', pay -> 'percent',
'taxRate', pay -> 'taxRate',
'anchor', pay -> 'anchor'));
return new;
end;
$$;
drop trigger if exists
user_settings_guard_pay
on public.user_settings;
create trigger user_settings_guard_pay
before insert or update
on public.user_settings
for each row
execute function
public.guard_user_pay_settings();
create or replace function
public.guard_member_permissions()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
old_fin text;
new_fin text;
old_acc text;
new_acc text;
begin
if auth.uid() is null then
return new;
end if;
old_fin := old.perms ->>
'edit_financial_settings';
new_fin := new.perms ->>
'edit_financial_settings';
old_acc := old.perms ->>
'manage_access';
new_acc := new.perms ->>
'manage_access';
if (
old_fin is distinct from new_fin
or old_acc is distinct from new_acc
)
and (
public.is_owner()
or public.my_role(old.org_id) <>
'manager'
) then
raise exception 'not allowed';
end if;
return new;
end;
$$;
drop trigger if exists
memberships_guard_permissions
on public.memberships;
create trigger
memberships_guard_permissions
before update of perms
on public.memberships
for each row
execute function
public.guard_member_permissions();
create or replace function
public.guard_invitation_permissions()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
if auth.uid() is not null
and (
new.perms ?
'edit_financial_settings'
or new.perms ? 'manage_access'
)
and (
public.is_owner()
or public.my_role(new.org_id) <>
'manager'
) then
raise exception 'not allowed';
end if;
return new;
end;
$$;
drop trigger if exists
invitations_guard_permissions
on public.invitations;
create trigger
invitations_guard_permissions
before insert or update of perms
on public.invitations
for each row
execute function
public.guard_invitation_permissions();
create or replace function
public.
guard_role_financial_permission()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
old_fin text;
new_fin text;
begin
if auth.uid() is null then
return new;
end if;
new_fin := new.perms ->>
'edit_financial_settings';
if tg_op = 'UPDATE' then
old_fin := old.perms ->>
'edit_financial_settings';
end if;
if old_fin is distinct from new_fin
and (
public.is_owner()
or public.my_role(new.org_id) <>
'manager'
) then
raise exception 'not allowed';
end if;
return new;
end;
$$;
drop trigger if exists
organization_roles_guard_financial
on public.organization_roles;
create trigger
organization_roles_guard_financial
before insert or update of perms
on public.organization_roles
for each row
execute function
public.
guard_role_financial_permission();

drop function if exists
public.org_members_below(uuid);
create function
public.org_members_below(p_org uuid)
returns table (
membership_id uuid,
user_id uuid,
name text,
email text,
role text,
branch_names text,
inviter_name text,
inviter_email text,
status text,
first_name text,
last_name text,
blocked boolean,
branch_id uuid,
branch_ids uuid[],
membership_org_id uuid,
can_invite_override boolean,
manage_access_override boolean,
edit_financial_override boolean,
can_edit_financial boolean,
pay_settings jsonb
)
language sql
stable
security definer
set search_path = public
as $$
with recursive me as (
select auth.uid() as uid,
lower(coalesce(
(select e.email from
public.user_emails e
where e.user_id = auth.uid()
order by e.is_primary desc
limit 1),
(select u.email from auth.users u
where u.id = auth.uid()), '')) as
email,
public.is_owner() as is_owner,
public.my_role(p_org) as my_role,
public.can_manage_access_member(
p_org, auth.uid()) as manage_access
),
visible as (
select m.id, m.user_id,
lower(coalesce(
(select e.email from
public.user_emails e
where e.user_id = m.user_id
order by e.is_primary desc
limit 1),
(select u.email from auth.users u
where u.id = m.user_id), '')) as email
from public.memberships m, me
where m.org_id = p_org and m.active
and m.user_id <> me.uid
and not exists (
select 1 from public.profiles pp
where pp.id = m.user_id
and coalesce(pp.platform_owner, false)
)
and not me.is_owner
and (
me.my_role = 'manager'
or me.manage_access
or m.invited_by = me.uid
or (me.email <> ''
and lower(m.invited_by_email) =
me.email)
)
union
select c.id, c.user_id,
lower(coalesce(
(select e.email from
public.user_emails e
where e.user_id = c.user_id
order by e.is_primary desc
limit 1),
(select u.email from auth.users u
where u.id = c.user_id), ''))
from public.memberships c
join visible v
on c.invited_by = v.user_id
or (v.email <> ''
and lower(c.invited_by_email) =
v.email)
where c.org_id = p_org and c.active
and not exists (
select 1 from public.profiles pp
where pp.id = c.user_id
and coalesce(pp.platform_owner, false)
)
)
select
m.id,
m.user_id,
coalesce(nullif(trim(concat_ws(' ',
pr.first_name, pr.last_name)), ''),
pr.display_name, ''),
coalesce(
(select e.email from
public.user_emails e
where e.user_id = m.user_id
order by e.is_primary desc limit 1),
(select u.email from auth.users u
where u.id = m.user_id), ''),
m.role,
coalesce((select string_agg(
b.name, ', ' order by b.name)
from public.membership_branches mb
join public.branches b
on b.id = mb.branch_id
where mb.membership_id = m.id), ''),
coalesce(nullif(trim(concat_ws(' ',
ip.first_name, ip.last_name)), ''),
ip.display_name, ''),
coalesce(nullif(m.invited_by_email,
''),
(select e.email from
public.user_emails e
where e.user_id = m.invited_by
order by e.is_primary desc limit 1),
(select u.email from auth.users u
where u.id = m.invited_by), ''),
coalesce(m.status, 'active'),
coalesce(pr.first_name, ''),
coalesce(pr.last_name, ''),
coalesce(pr.blocked, false),
(select mb.branch_id
from public.membership_branches mb
where mb.membership_id = m.id
limit 1),
(select array_agg(mb.branch_id
order by b.name)
from public.membership_branches mb
join public.branches b
on b.id = mb.branch_id
where mb.membership_id = m.id),
m.org_id,
case when jsonb_typeof(
m.perms -> 'can_invite') = 'boolean'
then (m.perms ->>
'can_invite')::boolean
end,
case when jsonb_typeof(
m.perms -> 'manage_access') =
'boolean'
then (m.perms ->>
'manage_access')::boolean
end,
case when jsonb_typeof(
m.perms ->
'edit_financial_settings') =
'boolean'
then (m.perms ->>
'edit_financial_settings')::boolean
end,
public.
can_edit_financial_member(m.id),
case when
public.can_edit_financial_member(m.id)
then m.pay_settings end
from public.memberships m
join visible v on v.id = m.id
left join public.profiles pr
on pr.id = m.user_id
left join public.profiles ip
on ip.id = m.invited_by
where m.org_id = p_org and m.active
and not coalesce(pr.platform_owner,
false)
order by public.role_rank(m.role), 3,
4;
$$;
revoke all on function
public.org_members_below(uuid)
from public;
grant execute on function
public.org_members_below(uuid)
to authenticated;
drop function if exists
public.my_all_invitees();
create function
public.my_all_invitees()
returns table (
id uuid,
user_id uuid,
email text,
first_name text,
last_name text,
display_name text,
invitee_name text,
role text,
status text,
blocked boolean,
org_names text,
last_org_name text,
membership_id uuid,
membership_org_id uuid,
branch_id uuid,
branch_ids uuid[],
pending_count bigint,
can_invite_override boolean,
pay_settings jsonb
)
language plpgsql
security definer
set search_path = public
as $$
declare
v_email text := lower(
coalesce(auth.jwt() ->> 'email', '')
);
begin
if v_email = '' then
select lower(au.email)
into v_email
from auth.users au
where au.id = auth.uid();
v_email := coalesce(v_email, '');
end if;
perform
public.claim_my_invitee_links();
update public.invitations i
set invited_by = o.created_by,
invited_by_email = lower(u.email)
from public.organizations o
join auth.users u
on u.id = o.created_by
where i.org_id = o.id
and i.role = 'manager'
and i.status in (
'pending', 'accepted'
)
and i.invited_by is null;
update public.invitations i
set invited_by_email = lower(u.email)
from auth.users u
where u.id = i.invited_by
and coalesce(
i.invited_by_email, ''
) = '';
update public.invitee_links l
set inviter_id = i.invited_by,
inviter_email = coalesce(
nullif(i.invited_by_email, ''),
l.inviter_email
),
updated_at = now()
from public.invitations i
where l.invitation_id = i.id
and l.inviter_id is null
and i.invited_by is not null;
perform public.sync_invitee_link_org(
auth.uid(),
coalesce(u.id, e.user_id),
i.email::text,
coalesce(i.invitee_name, ''),
i.role,
o.name,
i.status,
i.id,
i.org_id
)
from public.invitations i
join public.organizations o
on o.id = i.org_id
left join auth.users u
on lower(u.email) =
lower(i.email::text)
left join public.user_emails e
on lower(e.email::text) =
lower(i.email::text)
where i.status in (
'pending', 'accepted'
)
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
);
update public.invitee_links l
set invitee_id = x.user_id,
updated_at = now()
from (
select u.id as user_id,
lower(u.email) as email
from auth.users u
union
select e.user_id,
lower(e.email::text)
from public.user_emails e
) x
where l.inviter_id = auth.uid()
and l.invitee_id is null
and x.email = lower(l.email);
return query
select
l.id,
l.invitee_id,
coalesce(
(
select e.email::text
from public.user_emails e
where e.user_id = l.invitee_id
order by e.is_primary desc
limit 1
),
u.email,
l.email
),
coalesce(p.first_name, ''),
coalesce(p.last_name, ''),
coalesce(p.display_name, ''),
l.invitee_name,
coalesce(
(
select m.role
from public.memberships m
where m.user_id = l.invitee_id
and m.org_id = l.org_id
limit 1
),
l.role
),
case
when exists (
select 1
from public.memberships mm
where mm.user_id = l.invitee_id
and mm.org_id = l.org_id
)
then 'accepted'
when l.invitee_id is not null
and exists (
select 1
from public.invitations i
where i.org_id = l.org_id
and lower(i.email::text) =
lower(l.email)
and i.status = 'pending'
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
)
)
then 'waiting_acceptance'
when l.status = 'accepted'
then 'accepted'
else 'pending'
end,
coalesce(p.blocked, false),
coalesce(
nullif(
(
select string_agg(
distinct o.name, ', '
)
from public.memberships m
join public.organizations o
on o.id = m.org_id
where m.user_id = l.invitee_id
),
''
),
l.org_name
),
l.org_name,
(
select m.id
from public.memberships m
where m.user_id = l.invitee_id
and m.org_id = l.org_id
limit 1
),
l.org_id,
(
select mb.branch_id
from public.memberships m
join public.membership_branches mb
on mb.membership_id = m.id
where m.user_id = l.invitee_id
and m.org_id = l.org_id
limit 1
),
coalesce(
(
select array_agg(
mb.branch_id order by b.name
)
from public.memberships m
join public.membership_branches mb
on mb.membership_id = m.id
join public.branches b
on b.id = mb.branch_id
where m.user_id = l.invitee_id
and m.org_id = l.org_id
),
(
select coalesce(
i.branch_ids,
case
when i.branch_id is not null
then array[i.branch_id]
end
)
from public.invitations i
where i.org_id = l.org_id
and lower(i.email::text) =
lower(l.email)
and i.status = 'pending'
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
)
order by i.expires_at desc
limit 1
)
),
(
select count(*)
from public.invitations i
where i.org_id = l.org_id
and lower(i.email::text) =
lower(l.email)
and i.status = 'pending'
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
)
),
coalesce(
(
select case
when jsonb_typeof(
m.perms -> 'can_invite'
) = 'boolean'
then (
m.perms ->> 'can_invite'
)::boolean
end
from public.memberships m
where m.user_id = l.invitee_id
and m.org_id = l.org_id
limit 1
),
(
select case
when jsonb_typeof(
i.perms -> 'can_invite'
) = 'boolean'
then (
i.perms ->> 'can_invite'
)::boolean
end
from public.invitations i
where i.org_id = l.org_id
and lower(i.email::text) =
lower(l.email)
and i.status = 'pending'
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
)
order by i.expires_at desc
limit 1
)
),
case when
public.can_edit_financial_invitee(
l.org_id, l.invitee_id, l.role)
then coalesce(
(
select m.pay_settings
from public.memberships m
where m.user_id = l.invitee_id
and m.org_id = l.org_id
limit 1
),
(
select i.pay_settings
from public.invitations i
where i.org_id = l.org_id
and lower(i.email::text) =
lower(l.email)
and i.status = 'pending'
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
)
order by i.expires_at desc
limit 1
)
) end
from public.invitee_links l
left join public.profiles p
on p.id = l.invitee_id
left join auth.users u
on u.id = l.invitee_id
where l.inviter_id = auth.uid()
and l.invitee_id is distinct
from auth.uid()
and lower(l.email) <> v_email
and (
l.status in ('pending', 'accepted')
or l.invitee_id is not null
)
order by lower(
coalesce(
p.display_name,
l.invitee_name,
l.email
)
);
end;
$$;
grant execute on function
public.my_all_invitees()
to authenticated;

create or replace function
public.email_has_account(
p_email text
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
select case
when public.is_owner()
or exists (
select 1
from public.memberships m
where m.user_id = auth.uid()
and m.role = 'manager'
)
then
exists (
select 1
from auth.users u
where lower(u.email) =
lower(p_email)
)
or exists (
select 1
from public.user_emails e
where lower(e.email::text) =
lower(p_email)
)
else false
end;
$$;
revoke all on function
public.email_has_account(text)
from public;
grant execute on function
public.email_has_account(text)
to authenticated;

do $$
declare
tbl text;
cols text;
begin
foreach tbl in array array[
'memberships', 'invitations']
loop
select string_agg(
quote_ident(column_name),
', ' order by ordinal_position)
into cols
from information_schema.columns
where table_schema = 'public'
and table_name = tbl
and column_name <> 'pay_settings';
execute format(
'revoke select on public.%I ' ||
'from authenticated, anon', tbl);
execute format(
'grant select (%s) ' ||
'on public.%I to authenticated',
cols, tbl);
end loop;
end;
$$;
alter table public.records
add column if not exists
manual boolean not null
default false;
alter table public.memberships
drop constraint if exists
memberships_role_check;
alter table public.memberships
add constraint memberships_role_check
check (
role in (
'manager','assistant_manager',
'sales_manager','store_manager',
'supervisor','accountant','hr',
'salesperson','warehouse_worker',
'driver','installer','employee'
)
or role like 'custom:%'
);
create or replace function
public.role_rank(p_role text)
returns int
language sql
immutable
as $$
select case p_role
when 'manager' then 0
when 'assistant_manager' then 1
when 'sales_manager' then 2
when 'store_manager' then 3
when 'supervisor' then 4
when 'accountant' then 5
when 'hr' then 6
when 'salesperson' then 7
when 'warehouse_worker' then 8
when 'driver' then 9
when 'installer' then 10
when 'employee' then 11
else 99 end;
$$;
create or replace function
public.valid_org_role(
p_org uuid,
p_role text
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
select p_role in (
'manager','assistant_manager',
'sales_manager','store_manager',
'supervisor','accountant','hr',
'salesperson','warehouse_worker',
'driver','installer','employee'
)
or exists (
select 1
from public.organization_roles r
where r.org_id = p_org
and r.role_key = p_role
);
$$;
revoke all on function
public.valid_org_role(uuid,text)
from public;
grant execute on function
public.valid_org_role(uuid,text)
to authenticated;
create or replace function
public.role_perms_org(
p_org uuid,
p_role text
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
base jsonb;
policy jsonb;
invite_roles jsonb;
begin
base := case
when p_role = 'manager' then
jsonb_build_object(
'can_invite',true,
'manage_access',true,
'edit_financial_settings',true,
'view_members',true,
'manage_members',true,
'view_reports',true,
'view_records',true,
'edit_records',true,
'delete_records',true,
'view_branches',true,
'manage_branches',true,
'export_payroll',true,
'view_invitees',true,
'view_financial_settings',true,
'view_access',true)
when p_role in (
'assistant_manager',
'sales_manager','store_manager','hr')
then jsonb_build_object(
'can_invite',
p_role = 'sales_manager',
'view_members',true,
'view_reports',true,
'view_records',true,
'edit_records',true)
when p_role = 'supervisor' then
jsonb_build_object(
'view_members',true,
'view_reports',true,
'view_records',true)
when p_role = 'accountant' then
jsonb_build_object(
'view_members',true,
'view_reports',true,
'export_payroll',true)
else coalesce((
select coalesce(
r.perms,'{}'::jsonb)
|| jsonb_build_object(
'can_invite',r.can_invite)
from public.organization_roles r
where r.org_id = p_org
and r.role_key = p_role
limit 1
),'{}'::jsonb)
end;
policy :=
public.role_permissions_policy(p_org);
if jsonb_typeof(policy -> p_role)
= 'object' then
base := base || (policy -> p_role);
end if;
select coalesce((
select s.settings -> 'inviteRoles'
from public.user_settings s
join public.memberships m
on m.user_id = s.user_id
and m.org_id = s.org_id
where s.org_id = p_org
and m.role = 'manager'
and m.active
limit 1
),'{}'::jsonb)
into invite_roles;
if p_role <> 'manager'
and jsonb_typeof(
invite_roles -> p_role) = 'boolean'
then
base := base ||
jsonb_build_object(
'can_invite',
(invite_roles ->> p_role)::boolean);
end if;
if coalesce((base ->>
'can_invite')::boolean,false)
then
base := base ||
'{"view_invitees":true}'::jsonb;
end if;
if coalesce((base ->>
'manage_members')::boolean,false)
then
base := base ||
'{"view_members":true}'::jsonb;
end if;
if coalesce((base ->>
'export_payroll')::boolean,false)
then
base := base ||
'{"view_reports":true}'::jsonb;
end if;
if coalesce((base ->>
'edit_records')::boolean,false)
or coalesce((base ->>
'delete_records')::boolean,false)
then
base := base ||
'{"view_records":true}'::jsonb;
end if;
if coalesce((base ->>
'manage_branches')::boolean,false)
then
base := base ||
'{"view_branches":true}'::jsonb;
end if;
if coalesce((base ->>
'edit_financial_settings')::boolean,
false) then
base := base ||
jsonb_build_object(
'view_financial_settings',true);
end if;
if coalesce((base ->>
'manage_access')::boolean,false)
then
base := base ||
'{"view_access":true}'::jsonb;
end if;
return base;
end;
$$;
revoke all on function
public.role_perms_org(uuid,text)
from public;
grant execute on function
public.role_perms_org(uuid,text)
to authenticated;
create or replace function
public.can_manual_clock(
p_membership uuid
)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
target public.memberships;
caller public.memberships;
perms jsonb;
begin
select * into target
from public.memberships
where id = p_membership
and active;
if not found then return false;
end if;
if exists (
select 1 from public.profiles p
where p.id = target.user_id
and p.platform_owner) then
return false;
end if;
select * into caller
from public.memberships
where org_id = target.org_id
and user_id = auth.uid()
and active;
if not found then return false;
end if;
if caller.role = 'manager' then
return true;
end if;
perms :=
public.member_perms_org(caller.id);
if caller.id = target.id then
return caller.role in (
'assistant_manager','accountant',
'hr','store_manager')
or coalesce((perms ->>
'edit_records')::boolean,false)
or coalesce((perms ->>
'manage_members')::boolean,false);
end if;
if target.role = 'manager' then
return false;
end if;
if caller.role in (
'assistant_manager','accountant','hr')
then return true;
end if;
if caller.role = 'store_manager'
and public.role_rank_org(
target.org_id,caller.role)
< public.role_rank_org(
target.org_id,target.role)
then return true;
end if;
return (
coalesce((perms ->>
'edit_records')::boolean,false)
or coalesce((perms ->>
'manage_members')::boolean,false))
and (
public.role_rank_org(
target.org_id,caller.role)
< public.role_rank_org(
target.org_id,target.role)
or public.can_manage_descendant(
target.id));
end;
$$;
revoke all on function
public.can_manual_clock(uuid)
from public;
grant execute on function
public.can_manual_clock(uuid)
to authenticated;
create or replace function
public.manual_clock_employees(
p_org uuid
)
returns table (
membership_id uuid,
user_id uuid,
name text,
email text,
role text
)
language sql
stable
security definer
set search_path = public
as $$
select m.id,m.user_id,
coalesce(nullif(trim(concat_ws(
' ',p.first_name,p.last_name)),''),
p.display_name,e.email,''),
coalesce(e.email,''),m.role
from public.memberships m
left join public.profiles p
on p.id = m.user_id
left join lateral (
select ue.email
from public.user_emails ue
where ue.user_id = m.user_id
order by ue.is_primary desc
limit 1
) e on true
where m.org_id = p_org
and m.active
and public.can_manual_clock(m.id)
order by public.role_rank(m.role),3;
$$;
revoke all on function
public.manual_clock_employees(uuid)
from public;
grant execute on function
public.manual_clock_employees(uuid)
to authenticated;
create or replace function
public.save_manual_clock(
p_membership uuid,
p_branch uuid,
p_date date,
p_in text,
p_out text
)
returns public.records
language plpgsql
security definer
set search_path = public
as $$
declare
target public.memberships;
org_row public.organizations;
tz text;
tin timestamptz;
tout timestamptz;
row_out public.records;
begin
if not public.can_manual_clock(
p_membership) then
raise exception 'not_allowed';
end if;
select * into target
from public.memberships
where id = p_membership;
select * into org_row
from public.organizations
where id = target.org_id;
if coalesce(org_row.blocked,false)
then raise exception 'org_blocked';
end if;
if p_branch is not null
and not exists (
select 1 from public.branches b
where b.id = p_branch
and b.org_id = target.org_id)
then raise exception 'bad_branch';
end if;
if p_date is null
or p_in !~ '^[0-9]{1,2}:[0-9]{2}$'
or p_out !~ '^[0-9]{1,2}:[0-9]{2}$'
then raise exception 'bad_punch_time';
end if;
tz := coalesce(
nullif(org_row.timezone,''),
'America/Toronto');
tin := (p_date + p_in::time)
at time zone tz;
tout := (p_date + p_out::time)
at time zone tz;
if tout <= tin then
tout := tout + interval '1 day';
end if;
perform set_config(
'app.manual_clock','1',true);
insert into public.records (
client_id,org_id,user_id,branch_id,
type,record_date,hours,clock_in,
clock_out,punched_at,manual)
values (
'manual:' || gen_random_uuid()::text,
target.org_id,target.user_id,p_branch,
'shift',p_date,
round((extract(epoch from
(tout - tin)) / 3600)::numeric,4),
tin,tout,tin,true)
returning * into row_out;
return row_out;
end;
$$;
revoke all on function
public.save_manual_clock(
uuid,uuid,date,text,text)
from public;
grant execute on function
public.save_manual_clock(
uuid,uuid,date,text,text)
to authenticated;
create or replace function
public.save_own_sale(
p_id uuid,
p_org uuid,
p_branch uuid,
p_date date,
p_invoice text,
p_amount numeric,
p_cash boolean
)
returns public.records
language plpgsql
security definer
set search_path = public
as $$
declare
row_out public.records;
begin
if auth.uid() is null
or not exists (
select 1 from public.memberships m
where m.org_id = p_org
and m.user_id = auth.uid()
and m.active)
then raise exception 'not_allowed';
end if;
if p_branch is not null
and not exists (
select 1 from public.branches b
where b.id = p_branch
and b.org_id = p_org)
then raise exception 'bad_branch';
end if;
if p_date is null
or p_amount is null
or p_amount < 0
then raise exception 'bad_sale';
end if;
perform set_config(
'app.own_sale','1',true);
if p_id is null then
insert into public.records (
client_id,org_id,user_id,branch_id,
type,record_date,amount,cash,invoice)
values (
'sale:' || gen_random_uuid()::text,
p_org,auth.uid(),p_branch,'sale',
p_date,p_amount,coalesce(p_cash,false),
coalesce(p_invoice,''))
returning * into row_out;
else
update public.records
set branch_id = p_branch,
record_date = p_date,
amount = p_amount,
cash = coalesce(p_cash,false),
invoice = coalesce(p_invoice,'')
where id = p_id
and org_id = p_org
and user_id = auth.uid()
and type = 'sale'
returning * into row_out;
if not found then
raise exception 'not_allowed';
end if;
end if;
return row_out;
end;
$$;
revoke all on function
public.save_own_sale(
uuid,uuid,uuid,date,text,numeric,boolean)
from public;
grant execute on function
public.save_own_sale(
uuid,uuid,uuid,date,text,numeric,boolean)
to authenticated;
create or replace function
public.delete_own_sale(p_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
perform set_config(
'app.own_sale','1',true);
delete from public.records
where id = p_id
and user_id = auth.uid()
and type = 'sale';
return found;
end;
$$;
revoke all on function
public.delete_own_sale(uuid)
from public;
grant execute on function
public.delete_own_sale(uuid)
to authenticated;
create or replace function
public.guard_shift_sale_records()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
target_id uuid;
begin
if auth.uid() is null or coalesce(current_setting('app.delete_user',true),'')='1' then return coalesce(new,old);
end if;
if tg_op = 'DELETE' then
if old.type = 'shift'
and coalesce(current_setting(
'app.manual_clock',true),'') <> '1'
and coalesce(current_setting(
'app.clock_punch',true),'') <> '1'
then
select m.id into target_id
from public.memberships m
where m.org_id = old.org_id
and m.user_id = old.user_id
and m.active limit 1;
if target_id is null
or not public.can_manual_clock(
target_id)
then raise exception 'not_allowed';
end if;
end if;
if old.type = 'sale'
and old.user_id <> auth.uid()
and coalesce(current_setting(
'app.own_sale',true),'') <> '1'
then raise exception 'not_allowed';
end if;
return old;
end if;
if new.type = 'shift'
and coalesce(current_setting(
'app.manual_clock',true),'') <> '1'
and coalesce(current_setting(
'app.clock_punch',true),'') <> '1'
then
select m.id into target_id
from public.memberships m
where m.org_id = new.org_id
and m.user_id = new.user_id
and m.active limit 1;
if target_id is null
or not public.can_manual_clock(
target_id)
then raise exception 'not_allowed';
end if;
end if;
if new.type = 'sale'
and new.user_id <> auth.uid()
and coalesce(current_setting(
'app.own_sale',true),'') <> '1'
then raise exception 'not_allowed';
end if;
return new;
end;
$$;
drop trigger if exists
records_guard_shift_sale
on public.records;
create trigger
records_guard_shift_sale
before insert or update or delete
on public.records
for each row execute function
public.guard_shift_sale_records();

notify pgrst, 'reload schema';
commit;
begin;
create or replace function
public.role_permissions_policy(
p_org uuid
)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
select coalesce((
select s.settings ->
'rolePermissions'
from public.user_settings s
join public.memberships m
on m.user_id = s.user_id
and m.org_id = s.org_id
where s.org_id = p_org
and m.role = 'manager'
and m.active
limit 1
), '{}'::jsonb);
$$;
revoke all on function
public.role_permissions_policy(
uuid)
from public;
grant execute on function
public.role_permissions_policy(
uuid)
to authenticated;
create or replace function
public.effective_role_permissions(
p_org uuid
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
if not public.is_member(p_org)
then
raise exception 'Not allowed';
end if;
return
public.role_permissions_policy(
p_org);
end;
$$;
revoke all on function
public.effective_role_permissions(
uuid)
from public;
grant execute on function
public.effective_role_permissions(
uuid)
to authenticated;
create or replace function
public.role_perms_org(
p_org uuid,
p_role text
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
base jsonb;
policy jsonb;
invite_roles jsonb;
begin
base := case
when p_role = 'manager' then
jsonb_build_object(
'can_invite', true,
'manage_access', true,
'edit_financial_settings',
true,
'view_members', true,
'manage_members', true,
'view_reports', true,
'view_records', true,
'edit_records', true,
'delete_records', true,
'view_branches', true,
'manage_branches', true,
'export_payroll', true,
'view_invitees', true,
'view_financial_settings',
true,
'view_access', true
)
when p_role =
'assistant_manager' then
jsonb_build_object(
'view_members', true,
'view_reports', true,
'view_records', true,
'edit_records', true
)
when p_role =
'sales_manager' then
jsonb_build_object(
'can_invite', true,
'view_members', true,
'view_reports', true,
'view_records', true,
'edit_records', true
)
when p_role =
'store_manager' then
jsonb_build_object(
'view_members', true,
'view_reports', true,
'view_records', true,
'edit_records', true
)
when p_role = 'supervisor' then
jsonb_build_object(
'view_members', true,
'view_reports', true,
'view_records', true
)
when p_role = 'accountant' then
jsonb_build_object(
'view_members', true,
'view_reports', true,
'export_payroll', true
)
else coalesce((
select coalesce(
r.perms, '{}'::jsonb)
|| jsonb_build_object(
'can_invite', r.can_invite
)
from public.organization_roles r
where r.org_id = p_org
and r.role_key = p_role
limit 1
), '{}'::jsonb)
end;
policy :=
public.role_permissions_policy(
p_org);
if jsonb_typeof(
policy -> p_role) = 'object'
then
base := base || (policy -> p_role);
end if;
select coalesce((
select s.settings -> 'inviteRoles'
from public.user_settings s
join public.memberships m
on m.user_id = s.user_id
and m.org_id = s.org_id
where s.org_id = p_org
and m.role = 'manager'
and m.active
limit 1
), '{}'::jsonb)
into invite_roles;
if p_role <> 'manager'
and jsonb_typeof(
invite_roles -> p_role) =
'boolean'
then
base := base ||
jsonb_build_object(
'can_invite',
(invite_roles ->> p_role)::boolean
);
end if;
if coalesce((base ->>
'can_invite')::boolean, false)
then
base := base ||
'{"view_invitees":true}'::jsonb;
end if;
if coalesce((base ->>
'manage_members')::boolean,
false)
then
base := base ||
'{"view_members":true}'::jsonb;
end if;
if coalesce((base ->>
'export_payroll')::boolean,
false)
then
base := base ||
'{"view_reports":true}'::jsonb;
end if;
if coalesce((base ->>
'edit_records')::boolean, false)
or coalesce((base ->>
'delete_records')::boolean,
false)
then
base := base ||
'{"view_records":true}'::jsonb;
end if;
if coalesce((base ->>
'manage_branches')::boolean,
false)
then
base := base ||
'{"view_branches":true}'::jsonb;
end if;
if coalesce((base ->>
'edit_financial_settings')
::boolean, false)
then
base := base ||
jsonb_build_object(
'view_financial_settings', true);
end if;
if coalesce((base ->>
'manage_access')::boolean,
false)
then
base := base ||
'{"view_access":true}'::jsonb;
end if;
return base;
end;
$$;
revoke all on function
public.role_perms_org(uuid, text)
from public;
grant execute on function
public.role_perms_org(uuid, text)
to authenticated;
create or replace function
public.set_role_permissions(
p_org uuid,
p_role text,
p_perms jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
v_manager uuid;
v_policy jsonb;
v_old jsonb;
v_new jsonb;
v_invite jsonb;
begin
if p_role = 'manager'
or p_role is null
or p_role = ''
then
raise exception 'Not allowed';
end if;
if not (
public.my_role(p_org) = 'manager'
or public.can_manage_access_member(
p_org, auth.uid())
) then
raise exception 'Not allowed';
end if;
if p_role not in (
'assistant_manager',
'sales_manager',
'store_manager',
'supervisor',
'accountant',
'salesperson',
'warehouse_worker',
'driver',
'installer',
'employee'
)
and not exists (
select 1
from public.organization_roles r
where r.org_id = p_org
and r.role_key = p_role
) then
raise exception 'Not allowed';
end if;
v_old := public.role_perms_org(
p_org, p_role);
v_new := coalesce(p_perms,
'{}'::jsonb);
if public.my_role(p_org) <>
'manager'
and (
coalesce((v_old ->>
'manage_access')::boolean,
false)
is distinct from
coalesce((v_new ->>
'manage_access')::boolean,
false)
or coalesce((v_old ->>
'edit_financial_settings')
::boolean, false)
is distinct from
coalesce((v_new ->>
'edit_financial_settings')
::boolean, false)
) then
raise exception 'Not allowed';
end if;
if coalesce((v_new ->>
'can_invite')::boolean, false)
then
v_new := v_new ||
'{"view_invitees":true}'::jsonb;
end if;
if coalesce((v_new ->>
'manage_members')::boolean,
false)
then
v_new := v_new ||
'{"view_members":true}'::jsonb;
end if;
if coalesce((v_new ->>
'export_payroll')::boolean,
false)
then
v_new := v_new ||
'{"view_reports":true}'::jsonb;
end if;
if coalesce((v_new ->>
'edit_records')::boolean, false)
or coalesce((v_new ->>
'delete_records')::boolean,
false)
then
v_new := v_new ||
'{"view_records":true}'::jsonb;
end if;
if coalesce((v_new ->>
'manage_branches')::boolean,
false)
then
v_new := v_new ||
'{"view_branches":true}'::jsonb;
end if;
if coalesce((v_new ->>
'edit_financial_settings')
::boolean, false)
then
v_new := v_new ||
jsonb_build_object(
'view_financial_settings', true);
end if;
if coalesce((v_new ->>
'manage_access')::boolean,
false)
then
v_new := v_new ||
'{"view_access":true}'::jsonb;
end if;
select m.user_id into v_manager
from public.memberships m
where m.org_id = p_org
and m.role = 'manager'
and m.active
limit 1;
if v_manager is null then
raise exception 'Not allowed';
end if;
v_policy :=
public.role_permissions_policy(
p_org);
v_policy := v_policy ||
jsonb_build_object(p_role, v_new);
select coalesce((
select s.settings -> 'inviteRoles'
from public.user_settings s
where s.user_id = v_manager
and s.org_id = p_org
limit 1
), '{}'::jsonb)
into v_invite;
v_invite := v_invite ||
jsonb_build_object(
p_role,
coalesce((v_new ->>
'can_invite')::boolean, false)
);
insert into public.user_settings
(user_id, org_id, settings)
values (
v_manager,
p_org,
jsonb_build_object(
'rolePermissions', v_policy,
'inviteRoles', v_invite)
)
on conflict (user_id, org_id) do
update
set settings =
public.user_settings.settings ||
jsonb_build_object(
'rolePermissions', v_policy,
'inviteRoles', v_invite),
updated_at = now();
update public.organization_roles
set perms = v_new,
can_invite = coalesce(
(v_new ->> 'can_invite')::boolean,
false),
updated_at = now()
where org_id = p_org
and role_key = p_role;
return v_policy;
end;
$$;
revoke all on function
public.set_role_permissions(
uuid, text, jsonb)
from public;
grant execute on function
public.set_role_permissions(
uuid, text, jsonb)
to authenticated;
commit;
begin;
alter table public.memberships
alter column photo_policy
set default 'required';
alter table public.memberships
alter column location_policy
set default 'required';
update public.memberships
set photo_policy='required'
where photo_policy='optional';
update public.memberships
set location_policy='required'
where location_policy='optional';
alter table public.organizations
add column if not exists blocked
boolean not null default false;
alter table public.records
add column if not exists
clock_in_client_id text;
alter table public.records
add column if not exists
clock_out_client_id text;
alter table public.records
add column if not exists
clock_in_photo_path text;
alter table public.records
add column if not exists
clock_out_photo_path text;
alter table public.records
add column if not exists
clock_in_lat double precision;
alter table public.records
add column if not exists
clock_in_lng double precision;
alter table public.records
add column if not exists
clock_out_lat double precision;
alter table public.records
add column if not exists
clock_out_lng double precision;
create unique index if not exists
records_clock_in_client_uidx
on public.records(clock_in_client_id)
where clock_in_client_id is not null;
create unique index if not exists
records_clock_out_client_uidx
on public.records(clock_out_client_id)
where clock_out_client_id is not null;
create index if not exists
records_open_shift_idx
on public.records(org_id,user_id,clock_in)
where type='shift' and clock_out is null;
create or replace function
public.clock_punch(
p_org uuid,
p_branch uuid,
p_action text,
p_client_id text,
p_punched_at timestamptz,
p_lat double precision default null,
p_lng double precision default null,
p_photo_path text default null)
returns public.records
language plpgsql
security definer
set search_path=public
as $$
declare
m public.memberships;
o public.organizations;
b public.branches;
r public.records;
d double precision;
begin
if auth.uid() is null then
raise exception 'not_signed_in';
end if;
if p_action not in ('in','out') then
raise exception 'bad_clock_action';
end if;
if coalesce(btrim(p_client_id),'')='' then
raise exception 'missing_client_id';
end if;
if p_punched_at is null
or p_punched_at>now()+interval '5 min'
or p_punched_at<now()-interval '31 days'
then
raise exception 'bad_punch_time';
end if;
select * into o
from public.organizations
where id=p_org;
if not found or o.blocked then
raise exception 'organization_blocked';
end if;
select * into m
from public.memberships
where org_id=p_org
and user_id=auth.uid()
and active;
if not found then
raise exception 'not_a_member';
end if;
perform set_config(
'app.clock_punch','1',true);
if p_action='in' then
select * into r
from public.records
where clock_in_client_id=p_client_id;
if found then return r; end if;
else
select * into r
from public.records
where clock_out_client_id=p_client_id;
if found then return r; end if;
end if;
if p_branch is not null then
select * into b
from public.branches
where id=p_branch and org_id=p_org;
if not found then
raise exception 'bad_branch';
end if;
if m.scope='branch' and not exists(
select 1
from public.membership_branches mb
where mb.membership_id=m.id
and mb.branch_id=p_branch) then
raise exception 'branch_not_allowed';
end if;
elsif exists(
select 1 from public.branches
where org_id=p_org) then
raise exception 'branch_required';
end if;
if m.location_policy<>'off'
and (p_lat is null or p_lng is null)
then
raise exception 'location_required';
end if;
if p_branch is not null
and b.lat is not null
and b.lng is not null
and p_lat is not null
and p_lng is not null
and not m.remote_punch then
d:=6371000*acos(least(1,greatest(-1,
sin(radians(b.lat))*sin(radians(p_lat))+
cos(radians(b.lat))*cos(radians(p_lat))*
cos(radians(p_lng-b.lng)))));
if d>coalesce(b.radius_m,300) then
raise exception 'outside_branch_radius';
end if;
end if;
if p_action='in' then
select * into r
from public.records
where org_id=p_org
and user_id=auth.uid()
and type='shift'
and clock_in is not null
and clock_out is null
order by clock_in desc
limit 1;
if found then return r; end if;
insert into public.records(
client_id,org_id,user_id,branch_id,
type,record_date,clock_in,
clock_in_client_id,photo_path,
clock_in_photo_path,lat,lng,
clock_in_lat,clock_in_lng,punched_at)
values(
p_client_id,p_org,auth.uid(),p_branch,
'shift',
(p_punched_at at time zone
coalesce(o.timezone,'America/Toronto'))::date,
p_punched_at,p_client_id,p_photo_path,
p_photo_path,p_lat,p_lng,
p_lat,p_lng,p_punched_at)
returning * into r;
return r;
end if;
select * into r
from public.records
where org_id=p_org
and user_id=auth.uid()
and type='shift'
and clock_in is not null
and clock_out is null
order by clock_in desc
limit 1
for update;
if not found then
raise exception 'no_open_shift';
end if;
if p_punched_at<r.clock_in then
raise exception 'bad_punch_time';
end if;
update public.records
set clock_out=p_punched_at,
clock_out_client_id=p_client_id,
clock_out_photo_path=p_photo_path,
clock_out_lat=p_lat,
clock_out_lng=p_lng,
photo_path=coalesce(p_photo_path,photo_path),
lat=coalesce(p_lat,lat),
lng=coalesce(p_lng,lng),
punched_at=p_punched_at,
hours=round((extract(epoch from
(p_punched_at-r.clock_in))/3600)::numeric,4)
where id=r.id
returning * into r;
return r;
end;
$$;
revoke all on function
public.clock_punch(
uuid,uuid,text,text,timestamptz,
double precision,double precision,text)
from public;
grant execute on function
public.clock_punch(
uuid,uuid,text,text,timestamptz,
double precision,double precision,text)
to authenticated;

create or replace function
public.can_set_clock_policies(
p_membership uuid)
returns boolean
language plpgsql
stable
security definer
set search_path=public
as $$
declare
m public.memberships;
caller uuid;
perms jsonb;
begin
select * into m
from public.memberships
where id=p_membership
and active;
if not found then
return false;
end if;
if exists(
select 1 from public.profiles p
where p.id=m.user_id
and coalesce(p.platform_owner,false))
then
return false;
end if;
if public.my_role(m.org_id)='manager' then
return true;
end if;
select id into caller
from public.memberships
where org_id=m.org_id
and user_id=auth.uid()
and active;
if caller is not null then
perms:=public.member_perms_org(caller);
if coalesce(
(perms->>'manage_members')::boolean,
false)
or coalesce(
(perms->>'manage_access')::boolean,
false)
then
return true;
end if;
end if;
return public.can_manage_descendant(
p_membership);
end;
$$;
revoke all on function
public.can_set_clock_policies(uuid)
from public;
grant execute on function
public.can_set_clock_policies(uuid)
to authenticated;
create or replace function
public.member_clock_policies(
p_org uuid)
returns table(
membership_id uuid,
photo_policy text,
location_policy text)
language sql
stable
security definer
set search_path=public
as $$
select m.id,m.photo_policy,
m.location_policy
from public.memberships m
where m.org_id=p_org
and m.active
and (
m.user_id=auth.uid()
or public.can_set_clock_policies(m.id))
and not exists(
select 1 from public.profiles p
where p.id=m.user_id
and coalesce(p.platform_owner,false));
$$;
revoke all on function
public.member_clock_policies(uuid)
from public;
grant execute on function
public.member_clock_policies(uuid)
to authenticated;
create or replace function
public.set_member_clock_policies(
p_membership uuid,
p_photo_policy text,
p_location_policy text)
returns table(
membership_id uuid,
photo_policy text,
location_policy text)
language plpgsql
security definer
set search_path=public
as $$
begin
if p_photo_policy not in
('required','off')
or p_location_policy not in
('required','off')
then
raise exception 'bad_clock_policy';
end if;
if not public.can_set_clock_policies(
p_membership)
then
raise exception 'not_allowed';
end if;
update public.memberships
set photo_policy=p_photo_policy,
location_policy=p_location_policy
where id=p_membership;
return query
select m.id,m.photo_policy,
m.location_policy
from public.memberships m
where m.id=p_membership;
end;
$$;
revoke all on function
public.set_member_clock_policies(
uuid,text,text)
from public;
grant execute on function
public.set_member_clock_policies(
uuid,text,text)
to authenticated;
create or replace function
public.guard_clock_policies()
returns trigger
language plpgsql
security definer
set search_path=public
as $$
begin
if auth.uid() is null then
return new;
end if;
if (
old.photo_policy is distinct from
new.photo_policy
or old.location_policy is distinct from
new.location_policy)
and not public.can_set_clock_policies(
old.id)
then
raise exception 'not_allowed';
end if;
return new;
end;
$$;
drop trigger if exists
memberships_guard_clock_policies
on public.memberships;
create trigger
memberships_guard_clock_policies
before update of
photo_policy,location_policy
on public.memberships
for each row
execute function
public.guard_clock_policies();

create or replace function
public.set_org_week_start(
p_org uuid,
p_week_start int)
returns int
language plpgsql
security definer
set search_path=public
as $$
begin
if p_week_start not in (0,1,6) then
raise exception 'bad_week_start';
end if;
if public.my_role(p_org)<>'manager' then
raise exception 'not_allowed';
end if;
update public.organizations
set payroll_rules=
coalesce(payroll_rules,'{}'::jsonb)||
jsonb_build_object(
'weekStart',p_week_start)
where id=p_org;
return p_week_start;
end;
$$;
revoke all on function
public.set_org_week_start(uuid,int)
from public;
grant execute on function
public.set_org_week_start(uuid,int)
to authenticated;
notify pgrst,'reload schema';
commit;

alter table public.records
add column if not exists
recurring boolean not null
default false;
create or replace function
public.can_manage_pay_items(
p_membership uuid)
returns boolean
language plpgsql
stable
security definer
set search_path=public
as $$
declare
target public.memberships;
caller public.memberships;
perms jsonb;
begin
select * into target
from public.memberships
where id=p_membership
and active;
if not found then
return false;
end if;
if exists(
select 1 from public.profiles p
where p.id=target.user_id
and coalesce(p.platform_owner,false))
then
return false;
end if;
select * into caller
from public.memberships
where org_id=target.org_id
and user_id=auth.uid()
and active;
if not found then
return false;
end if;
if caller.role='manager' then
return true;
end if;
if caller.user_id=target.user_id then
return false;
end if;
if caller.role='accountant'
and target.role<>'manager' then
return true;
end if;
perms:=public.member_perms_org(caller.id);
if (
coalesce(
(perms->>'edit_financial_settings')
::boolean,false)
or coalesce(
(perms->>'edit_records')::boolean,false)
or coalesce(
(perms->>'manage_members')::boolean,false))
and (
public.role_rank(caller.role)<
public.role_rank(target.role)
or public.can_manage_descendant(
target.id))
then
return true;
end if;
return false;
end;
$$;
revoke all on function
public.can_manage_pay_items(uuid)
from public;
grant execute on function
public.can_manage_pay_items(uuid)
to authenticated;
create or replace function
public.list_pay_items(p_org uuid)
returns table(
id uuid,
membership_id uuid,
user_id uuid,
type text,
title text,
amount numeric,
record_date date,
recurring boolean)
language sql
stable
security definer
set search_path=public
as $$
select r.id,m.id,r.user_id,r.type,
r.title,r.amount,r.record_date,
r.recurring
from public.records r
join public.memberships m
on m.org_id=r.org_id
and m.user_id=r.user_id
and m.active
where r.org_id=p_org
and r.type in ('deduction','addition')
and public.can_manage_pay_items(m.id)
order by r.record_date desc,r.title;
$$;
revoke all on function
public.list_pay_items(uuid)
from public;
grant execute on function
public.list_pay_items(uuid)
to authenticated;
create or replace function
public.save_pay_item(
p_id uuid,
p_membership uuid,
p_type text,
p_title text,
p_amount numeric,
p_date date,
p_recurring boolean)
returns uuid
language plpgsql
security definer
set search_path=public
as $$
declare
target public.memberships;
saved uuid;
begin
if p_type not in
('deduction','addition')
or coalesce(btrim(p_title),'')=''
or p_amount is null
or p_amount<0
or p_date is null
then
raise exception 'bad_pay_item';
end if;
if not public.can_manage_pay_items(
p_membership)
then
raise exception 'not_allowed';
end if;
select * into target
from public.memberships
where id=p_membership;
if p_id is null then
insert into public.records(
client_id,org_id,user_id,type,
record_date,amount,title,recurring)
values(
'pay:'||gen_random_uuid()::text,
target.org_id,target.user_id,p_type,
p_date,p_amount,btrim(p_title),
coalesce(p_recurring,false))
returning id into saved;
else
update public.records
set type=p_type,title=btrim(p_title),
amount=p_amount,record_date=p_date,
recurring=coalesce(p_recurring,false)
where id=p_id
and org_id=target.org_id
and user_id=target.user_id
and type in ('deduction','addition')
returning id into saved;
if saved is null then
raise exception 'not_found';
end if;
end if;
return saved;
end;
$$;
revoke all on function
public.save_pay_item(
uuid,uuid,text,text,numeric,date,boolean)
from public;
grant execute on function
public.save_pay_item(
uuid,uuid,text,text,numeric,date,boolean)
to authenticated;
create or replace function
public.delete_pay_item(p_id uuid)
returns void
language plpgsql
security definer
set search_path=public
as $$
declare
target_id uuid;
begin
select m.id into target_id
from public.records r
join public.memberships m
on m.org_id=r.org_id
and m.user_id=r.user_id
where r.id=p_id
and r.type in ('deduction','addition');
if target_id is null
or not public.can_manage_pay_items(
target_id)
then
raise exception 'not_allowed';
end if;
delete from public.records
where id=p_id;
end;
$$;
revoke all on function
public.delete_pay_item(uuid)
from public;
grant execute on function
public.delete_pay_item(uuid)
to authenticated;
create or replace function
public.guard_pay_items()
returns trigger
language plpgsql
security definer
set search_path=public
as $$
declare
target_id uuid;
row_org uuid;
row_user uuid;
row_type text;
begin
if auth.uid() is null or coalesce(current_setting('app.delete_user',true),'')='1' then return coalesce(new,old);
end if;
if tg_op='DELETE' then
row_org:=old.org_id;
row_user:=old.user_id;
row_type:=old.type;
else
row_org:=new.org_id;
row_user:=new.user_id;
row_type:=new.type;
end if;
if row_type not in
('deduction','addition')
and not (
tg_op='UPDATE'
and old.type in
('deduction','addition'))
then
return coalesce(new,old);
end if;
select id into target_id
from public.memberships
where org_id=row_org
and user_id=row_user
and active;
if target_id is null
or not public.can_manage_pay_items(
target_id)
then
raise exception 'not_allowed';
end if;
return coalesce(new,old);
end;
$$;
drop trigger if exists
records_guard_pay_items
on public.records;
create trigger
records_guard_pay_items
before insert or update or delete
on public.records
for each row
execute function
public.guard_pay_items();

begin;
alter table public.memberships
add column if not exists
photo_policy text not null
default 'required';
alter table public.memberships
alter column photo_policy
set default 'required';
update public.memberships
set photo_policy='required'
where photo_policy='optional';
create or replace function
public.can_set_photo_policy(
p_membership uuid)
returns boolean
language plpgsql
stable
security definer
set search_path=public
as $$
declare
target public.memberships;
caller public.memberships;
perms jsonb;
begin
select * into target
from public.memberships
where id=p_membership
and active;
if not found then
return false;
end if;
if exists(
select 1 from public.profiles p
where p.id=target.user_id
and coalesce(p.platform_owner,false))
then
return false;
end if;
select * into caller
from public.memberships
where org_id=target.org_id
and user_id=auth.uid()
and active;
if not found then
return false;
end if;
if caller.role='manager' then
return true;
end if;
if target.role='manager' then
return false;
end if;
perms:=public.member_perms_org(caller.id);
if coalesce(
(perms->>'manage_access')::boolean,
false)
then
return true;
end if;
if coalesce(
(perms->>'manage_members')::boolean,
false)
and (
target.user_id=auth.uid()
or public.is_ancestor_of(
target.org_id,target.user_id))
then
return true;
end if;
return false;
end;
$$;
revoke all on function
public.can_set_photo_policy(uuid)
from public;
grant execute on function
public.can_set_photo_policy(uuid)
to authenticated;
create or replace function
public.member_photo_policies(
p_org uuid)
returns table(
membership_id uuid,
photo_policy text,
can_set boolean)
language sql
stable
security definer
set search_path=public
as $$
select m.id,m.photo_policy,
public.can_set_photo_policy(m.id)
from public.memberships m
where m.org_id=p_org
and m.active
and not exists(
select 1 from public.profiles p
where p.id=m.user_id
and coalesce(p.platform_owner,false))
and (
public.my_role(p_org)='manager'
or coalesce(
(public.member_perms_org(
(select c.id
from public.memberships c
where c.org_id=p_org
and c.user_id=auth.uid()
and c.active))
->>'manage_access')::boolean,
false)
or public.can_set_photo_policy(m.id));
$$;
revoke all on function
public.member_photo_policies(uuid)
from public;
grant execute on function
public.member_photo_policies(uuid)
to authenticated;
create or replace function
public.set_member_photo_policy(
p_membership uuid,
p_photo_policy text)
returns table(
membership_id uuid,
photo_policy text,
can_set boolean)
language plpgsql
security definer
set search_path=public
as $$
begin
if p_photo_policy not in
('required','off')
then
raise exception 'bad_photo_policy';
end if;
if not public.can_set_photo_policy(
p_membership)
then
raise exception 'not_allowed';
end if;
update public.memberships
set photo_policy=p_photo_policy
where id=p_membership;
return query
select m.id,m.photo_policy,
public.can_set_photo_policy(m.id)
from public.memberships m
where m.id=p_membership;
end;
$$;
revoke all on function
public.set_member_photo_policy(
uuid,text)
from public;
grant execute on function
public.set_member_photo_policy(
uuid,text)
to authenticated;
create or replace function
public.guard_photo_policy()
returns trigger
language plpgsql
security definer
set search_path=public
as $$
begin
if auth.uid() is null then
return new;
end if;
if old.photo_policy is distinct from
new.photo_policy
and not public.can_set_photo_policy(
old.id)
then
raise exception 'not_allowed';
end if;
return new;
end;
$$;
drop trigger if exists
memberships_guard_photo_policy
on public.memberships;
create trigger
memberships_guard_photo_policy
before update of photo_policy
on public.memberships
for each row
execute function
public.guard_photo_policy();
commit;
begin;
alter table public.memberships
add column if not exists
location_policy text not null
default 'required';
alter table public.memberships
alter column location_policy
set default 'required';
update public.memberships
set location_policy='required'
where location_policy='optional';
create or replace function
public.can_set_location_policy(
p_membership uuid)
returns boolean
language plpgsql
stable
security definer
set search_path=public
as $$
declare
target public.memberships;
caller public.memberships;
perms jsonb;
begin
select * into target
from public.memberships
where id=p_membership
and active;
if not found then
return false;
end if;
if exists(
select 1 from public.profiles p
where p.id=target.user_id
and coalesce(p.platform_owner,false))
then
return false;
end if;
select * into caller
from public.memberships
where org_id=target.org_id
and user_id=auth.uid()
and active;
if not found then
return false;
end if;
if caller.role='manager' then
return true;
end if;
if target.role='manager' then
return false;
end if;
perms:=public.member_perms_org(caller.id);
if coalesce(
(perms->>'manage_access')::boolean,
false)
then
return true;
end if;
if coalesce(
(perms->>'manage_members')::boolean,
false)
and (
target.user_id=auth.uid()
or public.is_ancestor_of(
target.org_id,target.user_id))
then
return true;
end if;
return false;
end;
$$;
revoke all on function
public.can_set_location_policy(uuid)
from public;
grant execute on function
public.can_set_location_policy(uuid)
to authenticated;
create or replace function
public.member_location_policies(
p_org uuid)
returns table(
membership_id uuid,
location_policy text,
can_set boolean)
language sql
stable
security definer
set search_path=public
as $$
select m.id,m.location_policy,
public.can_set_location_policy(m.id)
from public.memberships m
where m.org_id=p_org
and m.active
and not exists(
select 1 from public.profiles p
where p.id=m.user_id
and coalesce(p.platform_owner,false))
and (
public.my_role(p_org)='manager'
or coalesce(
(public.member_perms_org(
(select c.id
from public.memberships c
where c.org_id=p_org
and c.user_id=auth.uid()
and c.active))
->>'manage_access')::boolean,
false)
or public.can_set_location_policy(m.id));
$$;
revoke all on function
public.member_location_policies(uuid)
from public;
grant execute on function
public.member_location_policies(uuid)
to authenticated;
create or replace function
public.set_member_location_policy(
p_membership uuid,
p_location_policy text)
returns table(
membership_id uuid,
location_policy text,
can_set boolean)
language plpgsql
security definer
set search_path=public
as $$
begin
if p_location_policy not in
('required','off')
then
raise exception 'bad_location_policy';
end if;
if not public.can_set_location_policy(
p_membership)
then
raise exception 'not_allowed';
end if;
update public.memberships
set location_policy=p_location_policy
where id=p_membership;
return query
select m.id,m.location_policy,
public.can_set_location_policy(m.id)
from public.memberships m
where m.id=p_membership;
end;
$$;
revoke all on function
public.set_member_location_policy(
uuid,text)
from public;
grant execute on function
public.set_member_location_policy(
uuid,text)
to authenticated;
create or replace function
public.guard_location_policy()
returns trigger
language plpgsql
security definer
set search_path=public
as $$
begin
if auth.uid() is null then
return new;
end if;
if old.location_policy is distinct from
new.location_policy
and not public.can_set_location_policy(
old.id)
then
raise exception 'not_allowed';
end if;
return new;
end;
$$;
drop trigger if exists
memberships_guard_location_policy
on public.memberships;
create trigger
memberships_guard_location_policy
before update of location_policy
on public.memberships
for each row
execute function
public.guard_location_policy();
commit;
begin;
drop function if exists
public.financial_members(uuid);
create function
public.financial_members(p_org uuid)
returns table (
membership_id uuid,
user_id uuid,
name text,
email text,
role text,
membership_org_id uuid,
inviter_name text,
inviter_email text,
edit_financial_override boolean,
can_edit_financial boolean,
is_self boolean,
pay_settings jsonb
)
language sql
stable
security definer
set search_path = public
as $$
select
m.id,
m.user_id,
coalesce(nullif(trim(concat_ws(' ',
pr.first_name, pr.last_name)), ''),
pr.display_name, ''),
coalesce(
(select e.email
from public.user_emails e
where e.user_id = m.user_id
order by e.is_primary desc
limit 1),
(select u.email
from auth.users u
where u.id = m.user_id), ''),
m.role,
m.org_id,
coalesce(nullif(trim(concat_ws(' ',
ip.first_name, ip.last_name)), ''),
ip.display_name, ''),
coalesce(nullif(
m.invited_by_email, ''),
(select e.email
from public.user_emails e
where e.user_id = m.invited_by
order by e.is_primary desc
limit 1),
(select u.email
from auth.users u
where u.id = m.invited_by), ''),
case when jsonb_typeof(
m.perms ->
'edit_financial_settings') =
'boolean'
then (m.perms ->>
'edit_financial_settings')::boolean
end,
public.
can_edit_financial_member(m.id),
m.user_id = auth.uid(),
case when
m.user_id = auth.uid()
or public.
can_edit_financial_member(m.id)
then m.pay_settings end
from public.memberships m
left join public.profiles pr
on pr.id = m.user_id
left join public.profiles ip
on ip.id = m.invited_by
where m.org_id = p_org
and m.active
and not public.is_owner()
and not coalesce(
pr.platform_owner, false)
and (
m.user_id = auth.uid()
or public.
can_edit_financial_member(m.id)
)
and (
public.my_role(p_org) = 'manager'
or public.has_financial_permission(
p_org, auth.uid())
or m.user_id = auth.uid()
)
order by
(m.user_id = auth.uid()) desc,
public.role_rank_org(p_org, m.role),
3, 4;
$$;
revoke all on function
public.financial_members(uuid)
from public;
grant execute on function
public.financial_members(uuid)
to authenticated;
notify pgrst, 'reload schema';
commit;

begin;
create or replace function
public.can_use_sale_branch(
p_org uuid,
p_branch uuid
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
select case
when p_branch is null then
not exists (
select 1
from public.branches b
where b.org_id = p_org
)
else exists (
select 1
from public.branches b
join public.memberships m
on m.org_id = p_org
and m.user_id = auth.uid()
and m.active
where b.id = p_branch
and b.org_id = p_org
and (
m.scope <> 'branch'
or exists (
select 1
from public.membership_branches mb
where mb.membership_id = m.id
and mb.branch_id = b.id
)
)
)
end;
$$;
revoke all on function
public.can_use_sale_branch(uuid, uuid)
from public;
grant execute on function
public.can_use_sale_branch(uuid, uuid)
to authenticated;
create or replace function
public.guard_own_sale()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
v_row public.records;
v_closed boolean;
begin
v_row := coalesce(new, old);
if auth.uid() is null
or coalesce(current_setting(
'app.delete_user',true),'') = '1'
or v_row.type <> 'sale'
or v_row.org_id is null
or v_row.user_id
is distinct from auth.uid() then
return v_row;
end if;
if tg_op = 'UPDATE' and (
new.id <> old.id
or new.user_id <> old.user_id
or new.org_id <> old.org_id
or new.type <> old.type
) then
raise exception 'sale is fixed'
using errcode = '42501';
end if;
select exists (
select 1
from public.closed_months c
where c.org_id = v_row.org_id
and c.month =
to_char(v_row.record_date, 'YYYY-MM')
) into v_closed;
if v_closed and public.my_role(
v_row.org_id
) not in ('manager', 'sales_manager')
then
raise exception 'sale month is closed'
using errcode = '42501';
end if;
if tg_op = 'DELETE' then
return old;
end if;
if new.amount is null
or new.amount <= 0
or new.cash is null
or length(coalesce(
new.invoice, '')) > 100
or not public.is_member(new.org_id)
or not public.can_use_sale_branch(
new.org_id, new.branch_id
) then
raise exception 'invalid own sale'
using errcode = '42501';
end if;
return new;
end;
$$;
drop trigger if exists
guard_own_sale on public.records;
create trigger guard_own_sale
before insert or update or delete
on public.records
for each row
execute function
public.guard_own_sale();
drop policy if exists
records_update_own_sale
on public.records;
create policy records_update_own_sale
on public.records
for update
using (
type = 'sale'
and org_id is not null
and user_id = auth.uid()
and public.is_member(org_id)
and not exists (
select 1
from public.closed_months c
where c.org_id = records.org_id
and c.month =
to_char(
records.record_date, 'YYYY-MM')
)
)
with check (
type = 'sale'
and org_id is not null
and user_id = auth.uid()
and public.is_member(org_id)
and amount > 0
and cash is not null
and public.can_use_sale_branch(
org_id, branch_id
)
and not exists (
select 1
from public.closed_months c
where c.org_id = records.org_id
and c.month =
to_char(
records.record_date, 'YYYY-MM')
)
);
drop policy if exists
records_delete_own_sale
on public.records;
create policy records_delete_own_sale
on public.records
for delete
using (
type = 'sale'
and org_id is not null
and user_id = auth.uid()
and public.is_member(org_id)
and not exists (
select 1
from public.closed_months c
where c.org_id = records.org_id
and c.month =
to_char(
records.record_date, 'YYYY-MM')
)
);
notify pgrst, 'reload schema';
commit;
begin;
alter table public.records
add column if not exists
recurring boolean not null
default false;
create or replace function
public.can_manage_pay_items(
p_membership uuid
)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
target public.memberships;
caller public.memberships;
perms jsonb;
begin
select * into target
from public.memberships
where id = p_membership
and active;
if not found then
return false;
end if;
if exists (
select 1
from public.profiles p
where p.id = target.user_id
and coalesce(
p.platform_owner, false)
) then
return false;
end if;
select * into caller
from public.memberships
where org_id = target.org_id
and user_id = auth.uid()
and active;
if not found then
return false;
end if;
if caller.role = 'manager' then
return true;
end if;
if caller.user_id =
target.user_id then
return false;
end if;
if caller.role = 'accountant'
and target.role <> 'manager'
then
return true;
end if;
perms :=
public.member_perms_org(
caller.id);
return (
coalesce(
(perms ->>
'edit_financial_settings')
::boolean, false)
or coalesce(
(perms ->> 'edit_records')
::boolean, false)
or coalesce(
(perms ->> 'manage_members')
::boolean, false)
) and (
public.role_rank_org(
target.org_id, caller.role) <
public.role_rank_org(
target.org_id, target.role)
or public.
can_manage_descendant(
target.id)
);
end;
$$;
revoke all on function
public.can_manage_pay_items(uuid)
from public;
grant execute on function
public.can_manage_pay_items(uuid)
to authenticated;
drop function if exists
public.pay_item_targets(uuid);
create function
public.pay_item_targets(
p_org uuid
)
returns table (
membership_id uuid,
user_id uuid,
name text,
email text,
role text
)
language sql
stable
security definer
set search_path = public
as $$
select
m.id,
m.user_id,
coalesce(nullif(trim(
concat_ws(' ',
pr.first_name,
pr.last_name)), ''),
pr.display_name, ''),
coalesce(
(select e.email
from public.user_emails e
where e.user_id = m.user_id
order by e.is_primary desc
limit 1),
(select u.email
from auth.users u
where u.id = m.user_id), ''),
m.role
from public.memberships m
left join public.profiles pr
on pr.id = m.user_id
where m.org_id = p_org
and m.active
and public.
can_manage_pay_items(m.id)
order by
public.role_rank_org(
p_org, m.role), 3, 4;
$$;
revoke all on function
public.pay_item_targets(uuid)
from public;
grant execute on function
public.pay_item_targets(uuid)
to authenticated;
drop function if exists
public.list_pay_items(uuid);
create function
public.list_pay_items(
p_org uuid
)
returns table (
id uuid,
membership_id uuid,
user_id uuid,
type text,
title text,
amount numeric,
record_date date,
recurring boolean
)
language sql
stable
security definer
set search_path = public
as $$
select
r.id, m.id, r.user_id,
r.type, r.title, r.amount,
r.record_date, r.recurring
from public.records r
join public.memberships m
on m.org_id = r.org_id
and m.user_id = r.user_id
and m.active
where r.org_id = p_org
and r.type in
('deduction', 'addition')
and public.
can_manage_pay_items(m.id)
order by
r.record_date desc, r.title;
$$;
revoke all on function
public.list_pay_items(uuid)
from public;
grant execute on function
public.list_pay_items(uuid)
to authenticated;
create or replace function
public.pay_item_closed(
p_org uuid,
p_date date
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
select exists (
select 1
from public.closed_months c
where c.org_id = p_org
and c.month = to_char(
p_date, 'YYYY-MM')
) and public.my_role(p_org)
not in (
'manager', 'sales_manager');
$$;
revoke all on function
public.pay_item_closed(
uuid, date)
from public;
grant execute on function
public.pay_item_closed(
uuid, date)
to authenticated;
create or replace function
public.save_pay_item(
p_id uuid,
p_membership uuid,
p_type text,
p_title text,
p_amount numeric,
p_date date,
p_recurring boolean
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
target public.memberships;
saved uuid;
old_row public.records;
begin
if p_type not in
('deduction', 'addition')
or coalesce(
btrim(p_title), '') = ''
or length(btrim(p_title)) > 120
or p_amount is null
or p_amount <= 0
or p_date is null
then
raise exception 'bad_pay_item'
using errcode = '22023';
end if;
if not public.
can_manage_pay_items(
p_membership)
then
raise exception 'not_allowed'
using errcode = '42501';
end if;
select * into target
from public.memberships
where id = p_membership
and active;
if public.pay_item_closed(
target.org_id, p_date)
then
raise exception 'month_closed'
using errcode = '42501';
end if;
if p_id is null then
insert into public.records (
client_id, org_id, user_id,
type, record_date, amount,
title, recurring)
values (
'pay:' ||
gen_random_uuid()::text,
target.org_id,
target.user_id, p_type,
p_date, p_amount,
btrim(p_title),
coalesce(p_recurring, false))
returning id into saved;
else
select * into old_row
from public.records
where id = p_id
and org_id = target.org_id
and user_id = target.user_id
and type in
('deduction', 'addition');
if not found
or public.pay_item_closed(
old_row.org_id,
old_row.record_date)
then
raise exception 'not_found'
using errcode = '42501';
end if;
update public.records
set type = p_type,
title = btrim(p_title),
amount = p_amount,
record_date = p_date,
recurring =
coalesce(p_recurring, false)
where id = p_id
returning id into saved;
end if;
return saved;
end;
$$;
revoke all on function
public.save_pay_item(
uuid, uuid, text, text,
numeric, date, boolean)
from public;
grant execute on function
public.save_pay_item(
uuid, uuid, text, text,
numeric, date, boolean)
to authenticated;
create or replace function
public.delete_pay_item(
p_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
target_id uuid;
row_org uuid;
row_date date;
begin
select m.id, r.org_id,
r.record_date
into target_id, row_org,
row_date
from public.records r
join public.memberships m
on m.org_id = r.org_id
and m.user_id = r.user_id
and m.active
where r.id = p_id
and r.type in
('deduction', 'addition');
if target_id is null
or not public.
can_manage_pay_items(
target_id)
or public.pay_item_closed(
row_org, row_date)
then
raise exception 'not_allowed'
using errcode = '42501';
end if;
delete from public.records
where id = p_id;
end;
$$;
revoke all on function
public.delete_pay_item(uuid)
from public;
grant execute on function
public.delete_pay_item(uuid)
to authenticated;
create or replace function
public.guard_pay_items()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
target_id uuid;
row_org uuid;
row_user uuid;
row_date date;
old_date date;
begin
if auth.uid() is null
or coalesce(current_setting(
'app.delete_user',true),'') = '1' then
return coalesce(new, old);
end if;
if tg_op = 'DELETE' then
row_org := old.org_id;
row_user := old.user_id;
row_date := old.record_date;
old_date := old.record_date;
if old.type not in
('deduction', 'addition')
then
return old;
end if;
else
row_org := new.org_id;
row_user := new.user_id;
row_date := new.record_date;
if tg_op = 'UPDATE' then
old_date := old.record_date;
end if;
if new.type not in
('deduction', 'addition')
and not (
tg_op = 'UPDATE'
and old.type in
('deduction', 'addition'))
then
return new;
end if;
end if;
if row_org is null then
return coalesce(new, old);
end if;
select id into target_id
from public.memberships
where org_id = row_org
and user_id = row_user
and active;
if target_id is null
or not public.
can_manage_pay_items(
target_id)
or public.pay_item_closed(
row_org, row_date)
or (
old_date is not null
and public.pay_item_closed(
row_org, old_date))
then
raise exception 'not_allowed'
using errcode = '42501';
end if;
return coalesce(new, old);
end;
$$;
drop trigger if exists
records_guard_pay_items
on public.records;
create trigger
records_guard_pay_items
before insert or update
or delete
on public.records
for each row
execute function
public.guard_pay_items();
notify pgrst, 'reload schema';
commit;
begin;
alter table public.records
add column if not exists
manual boolean not null
default false;
alter table public.memberships
drop constraint if exists
memberships_role_check;
alter table public.memberships
add constraint memberships_role_check
check (
role in (
'manager',
'assistant_manager',
'sales_manager',
'store_manager',
'supervisor',
'accountant','hr',
'salesperson',
'warehouse_worker',
'driver','installer',
'employee'
)
or role like 'custom:%'
);
create or replace function
public.role_rank(p_role text)
returns int
language sql
immutable
as $$
select case p_role
when 'manager' then 0
when 'assistant_manager' then 1
when 'sales_manager' then 2
when 'store_manager' then 3
when 'supervisor' then 4
when 'accountant' then 5
when 'hr' then 6
when 'salesperson' then 7
when 'warehouse_worker' then 8
when 'driver' then 9
when 'installer' then 10
when 'employee' then 11
else 99 end;
$$;
create or replace function
public.valid_org_role(
p_org uuid,
p_role text
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
select p_role in (
'manager',
'assistant_manager',
'sales_manager',
'store_manager',
'supervisor',
'accountant','hr',
'salesperson',
'warehouse_worker',
'driver','installer',
'employee'
)
or exists (
select 1
from public.organization_roles r
where r.org_id = p_org
and r.role_key = p_role
);
$$;
revoke all on function
public.valid_org_role(uuid,text)
from public;
grant execute on function
public.valid_org_role(uuid,text)
to authenticated;
create or replace function
public.role_perms_org(
p_org uuid,
p_role text
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
base jsonb;
policy jsonb;
invite_roles jsonb;
begin
base := case
when p_role = 'manager' then
jsonb_build_object(
'can_invite',true,
'manage_access',true,
'edit_financial_settings',true,
'view_members',true,
'manage_members',true,
'view_reports',true,
'view_records',true,
'edit_records',true,
'delete_records',true,
'view_branches',true,
'manage_branches',true,
'export_payroll',true,
'view_invitees',true,
'view_financial_settings',true,
'view_access',true)
when p_role in (
'assistant_manager',
'sales_manager','store_manager','hr')
then jsonb_build_object(
'can_invite',
p_role = 'sales_manager',
'view_members',true,
'view_reports',true,
'view_records',true,
'edit_records',true)
when p_role = 'supervisor' then
jsonb_build_object(
'view_members',true,
'view_reports',true,
'view_records',true)
when p_role = 'accountant' then
jsonb_build_object(
'view_members',true,
'view_reports',true,
'export_payroll',true)
else coalesce((
select coalesce(
r.perms,'{}'::jsonb)
|| jsonb_build_object(
'can_invite',r.can_invite)
from public.organization_roles r
where r.org_id = p_org
and r.role_key = p_role
limit 1
),'{}'::jsonb)
end;
policy :=
public.role_permissions_policy(p_org);
if jsonb_typeof(policy -> p_role)
= 'object' then
base := base || (policy -> p_role);
end if;
select coalesce((
select s.settings -> 'inviteRoles'
from public.user_settings s
join public.memberships m
on m.user_id = s.user_id
and m.org_id = s.org_id
where s.org_id = p_org
and m.role = 'manager'
and m.active
limit 1
),'{}'::jsonb)
into invite_roles;
if p_role <> 'manager'
and jsonb_typeof(
invite_roles -> p_role) = 'boolean'
then
base := base ||
jsonb_build_object(
'can_invite',
(invite_roles ->> p_role)::boolean);
end if;
if coalesce((base ->>
'can_invite')::boolean,false)
then
base := base ||
'{"view_invitees":true}'::jsonb;
end if;
if coalesce((base ->>
'manage_members')::boolean,false)
then
base := base ||
'{"view_members":true}'::jsonb;
end if;
if coalesce((base ->>
'export_payroll')::boolean,false)
then
base := base ||
'{"view_reports":true}'::jsonb;
end if;
if coalesce((base ->>
'edit_records')::boolean,false)
or coalesce((base ->>
'delete_records')::boolean,false)
then
base := base ||
'{"view_records":true}'::jsonb;
end if;
if coalesce((base ->>
'manage_branches')::boolean,false)
then
base := base ||
'{"view_branches":true}'::jsonb;
end if;
if coalesce((base ->>
'edit_financial_settings')::boolean,
false) then
base := base ||
jsonb_build_object(
'view_financial_settings',true);
end if;
if coalesce((base ->>
'manage_access')::boolean,false)
then
base := base ||
'{"view_access":true}'::jsonb;
end if;
return base;
end;
$$;
revoke all on function
public.role_perms_org(uuid,text)
from public;
grant execute on function
public.role_perms_org(uuid,text)
to authenticated;
create or replace function
public.manual_clock_closed(
p_org uuid,
p_date date
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
select exists (
select 1
from public.closed_months c
where c.org_id = p_org
and c.month = to_char(
p_date, 'YYYY-MM')
) and public.my_role(p_org)
not in (
'manager', 'sales_manager');
$$;
revoke all on function
public.manual_clock_closed(
uuid, date)
from public;
grant execute on function
public.manual_clock_closed(
uuid, date)
to authenticated;
create or replace function
public.can_manual_clock(
p_membership uuid
)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
target public.memberships;
caller public.memberships;
perms jsonb;
begin
select * into target
from public.memberships
where id = p_membership
and active;
if not found then return false;
end if;
if exists (
select 1 from public.profiles p
where p.id = target.user_id
and p.platform_owner) then
return false;
end if;
select * into caller
from public.memberships
where org_id = target.org_id
and user_id = auth.uid()
and active;
if not found then return false;
end if;
if caller.role = 'manager' then
return true;
end if;
perms :=
public.member_perms_org(caller.id);
if caller.id = target.id then
return caller.role in (
'assistant_manager',
'accountant','hr',
'store_manager')
or coalesce((perms ->>
'edit_records')::boolean,false)
or coalesce((perms ->>
'manage_members')::boolean,false);
end if;
if target.role = 'manager' then
return false;
end if;
if caller.role in (
'assistant_manager',
'accountant','hr')
then return true;
end if;
if caller.role = 'store_manager'
and public.role_rank_org(
target.org_id,caller.role)
< public.role_rank_org(
target.org_id,target.role)
then return true;
end if;
return (
coalesce((perms ->>
'edit_records')::boolean,false)
or coalesce((perms ->>
'manage_members')::boolean,false))
and (
public.role_rank_org(
target.org_id,caller.role)
< public.role_rank_org(
target.org_id,target.role)
or public.can_manage_descendant(
target.id));
end;
$$;
revoke all on function
public.can_manual_clock(uuid)
from public;
grant execute on function
public.can_manual_clock(uuid)
to authenticated;
create or replace function
public.manual_clock_employees(
p_org uuid
)
returns table (
membership_id uuid,
user_id uuid,
name text,
email text,
role text
)
language sql
stable
security definer
set search_path = public
as $$
select m.id,m.user_id,
coalesce(nullif(trim(concat_ws(
' ',p.first_name,p.last_name)),''),
p.display_name,e.email,''),
coalesce(e.email,''),m.role
from public.memberships m
left join public.profiles p
on p.id = m.user_id
left join lateral (
select ue.email
from public.user_emails ue
where ue.user_id = m.user_id
order by ue.is_primary desc
limit 1
) e on true
where m.org_id = p_org
and m.active
and public.can_manual_clock(m.id)
order by public.role_rank(m.role),3;
$$;
revoke all on function
public.manual_clock_employees(uuid)
from public;
grant execute on function
public.manual_clock_employees(uuid)
to authenticated;
create or replace function
public.save_manual_clock(
p_membership uuid,
p_branch uuid,
p_date date,
p_in text,
p_out text
)
returns public.records
language plpgsql
security definer
set search_path = public
as $$
declare
target public.memberships;
org_row public.organizations;
tz text;
tin timestamptz;
tout timestamptz;
row_out public.records;
begin
if not public.can_manual_clock(
p_membership) then
raise exception 'not_allowed';
end if;
select * into target
from public.memberships
where id = p_membership;
select * into org_row
from public.organizations
where id = target.org_id;
if coalesce(org_row.blocked,false)
then raise exception 'org_blocked';
end if;
if p_branch is not null
and not exists (
select 1 from public.branches b
where b.id = p_branch
and b.org_id = target.org_id)
then raise exception 'bad_branch';
end if;
if exists (
select 1
from public.membership_branches mb
where mb.membership_id = target.id)
and not exists (
select 1
from public.membership_branches mb
where mb.membership_id = target.id
and mb.branch_id = p_branch)
then raise exception 'bad_branch';
end if;
if exists (
select 1
from public.memberships cm
join public.membership_branches mb
on mb.membership_id = cm.id
where cm.org_id = target.org_id
and cm.user_id = auth.uid()
and cm.active
and cm.role <> 'manager')
and not exists (
select 1
from public.memberships cm
join public.membership_branches mb
on mb.membership_id = cm.id
where cm.org_id = target.org_id
and cm.user_id = auth.uid()
and cm.active
and mb.branch_id = p_branch)
then raise exception 'bad_branch';
end if;
if p_date is not null
and public.manual_clock_closed(
target.org_id, p_date)
then raise exception 'month_closed';
end if;
if p_date is null
or p_in !~ '^[0-9]{1,2}:[0-9]{2}$'
or p_out !~ '^[0-9]{1,2}:[0-9]{2}$'
then raise exception 'bad_punch_time';
end if;
tz := coalesce(
nullif(org_row.timezone,''),
'America/Toronto');
tin := (p_date + p_in::time)
at time zone tz;
tout := (p_date + p_out::time)
at time zone tz;
if tout <= tin then
tout := tout + interval '1 day';
end if;
perform set_config(
'app.manual_clock','1',true);
insert into public.records (
client_id,org_id,user_id,branch_id,
type,record_date,hours,clock_in,
clock_out,punched_at,manual)
values (
'manual:' || gen_random_uuid()::text,
target.org_id,target.user_id,p_branch,
'shift',p_date,
round((extract(epoch from
(tout - tin)) / 3600)::numeric,4),
tin,tout,tin,true)
returning * into row_out;
return row_out;
end;
$$;
revoke all on function
public.save_manual_clock(
uuid,uuid,date,text,text)
from public;
grant execute on function
public.save_manual_clock(
uuid,uuid,date,text,text)
to authenticated;
create or replace function
public.guard_shift_sale_records()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
target_id uuid;
begin
if auth.uid() is null or coalesce(current_setting('app.delete_user',true),'')='1' then return coalesce(new,old);
end if;
if tg_op = 'DELETE' then
if old.type = 'shift'
and (coalesce(old.manual,false)
or old.user_id <> auth.uid())
and coalesce(current_setting(
'app.manual_clock',true),'') <> '1'
and coalesce(current_setting(
'app.clock_punch',true),'') <> '1'
then
select m.id into target_id
from public.memberships m
where m.org_id = old.org_id
and m.user_id = old.user_id
and m.active limit 1;
if target_id is null
or not public.can_manual_clock(
target_id)
then raise exception 'not_allowed';
end if;
end if;
if old.type = 'sale'
and old.user_id <> auth.uid()
and coalesce(current_setting(
'app.own_sale',true),'') <> '1'
then raise exception 'not_allowed';
end if;
return old;
end if;
if new.type = 'shift'
and (coalesce(new.manual,false)
or new.user_id <> auth.uid()
or (tg_op = 'UPDATE'
and coalesce(old.manual,false)))
and coalesce(current_setting(
'app.manual_clock',true),'') <> '1'
and coalesce(current_setting(
'app.clock_punch',true),'') <> '1'
then
select m.id into target_id
from public.memberships m
where m.org_id = new.org_id
and m.user_id = new.user_id
and m.active limit 1;
if target_id is null
or not public.can_manual_clock(
target_id)
then raise exception 'not_allowed';
end if;
end if;
if new.type = 'sale'
and new.user_id <> auth.uid()
and coalesce(current_setting(
'app.own_sale',true),'') <> '1'
then raise exception 'not_allowed';
end if;
return new;
end;
$$;
drop trigger if exists
records_guard_shift_sale
on public.records;
create trigger
records_guard_shift_sale
before insert or update or delete
on public.records
for each row execute function
public.guard_shift_sale_records();

notify pgrst, 'reload schema';
commit;

begin;
alter table public.memberships
add column if not exists
photo_policy text not null default 'required';
alter table public.memberships
add column if not exists
location_policy text not null default 'required';
alter table public.memberships
alter column photo_policy
set default 'required';
alter table public.memberships
alter column location_policy
set default 'required';
update public.memberships
set photo_policy='required'
where photo_policy='optional';
update public.memberships
set location_policy='required'
where location_policy='optional';
alter table public.organizations
add column if not exists blocked
boolean not null default false;
alter table public.records
add column if not exists
clock_in_client_id text;
alter table public.records
add column if not exists
clock_out_client_id text;
alter table public.records
add column if not exists
clock_in_photo_path text;
alter table public.records
add column if not exists
clock_out_photo_path text;
alter table public.records
add column if not exists
clock_in_lat double precision;
alter table public.records
add column if not exists
clock_in_lng double precision;
alter table public.records
add column if not exists
clock_out_lat double precision;
alter table public.records
add column if not exists
clock_out_lng double precision;
create unique index if not exists
records_clock_in_client_uidx
on public.records(clock_in_client_id)
where clock_in_client_id is not null;
create unique index if not exists
records_clock_out_client_uidx
on public.records(clock_out_client_id)
where clock_out_client_id is not null;
create index if not exists
records_open_shift_idx
on public.records(org_id,user_id,clock_in)
where type='shift' and clock_out is null;
create or replace function
public.clock_punch(
p_org uuid,
p_branch uuid,
p_action text,
p_client_id text,
p_punched_at timestamptz,
p_lat double precision default null,
p_lng double precision default null,
p_photo_path text default null)
returns public.records
language plpgsql
security definer
set search_path=public
as $$
declare
m public.memberships;
o public.organizations;
b public.branches;
r public.records;
begin
if auth.uid() is null then
raise exception 'not_signed_in';
end if;
if p_action not in ('in','out') then
raise exception 'bad_clock_action';
end if;
if coalesce(btrim(p_client_id),'')='' then
raise exception 'missing_client_id';
end if;
if p_punched_at is null
or p_punched_at>now()+interval '5 min'
or p_punched_at<now()-interval '31 days'
then
raise exception 'bad_punch_time';
end if;
select * into o
from public.organizations
where id=p_org;
if not found or o.blocked then
raise exception 'organization_blocked';
end if;
select * into m
from public.memberships
where org_id=p_org
and user_id=auth.uid()
and active;
if not found then
raise exception 'not_a_member';
end if;
perform set_config(
'app.clock_punch','1',true);
if p_action='in' then
select * into r
from public.records
where clock_in_client_id=p_client_id;
if found then return r; end if;
else
select * into r
from public.records
where clock_out_client_id=p_client_id;
if found then return r; end if;
end if;
if p_branch is not null then
select * into b
from public.branches
where id=p_branch and org_id=p_org;
if not found then
raise exception 'bad_branch';
end if;
if m.scope='branch' and not exists(
select 1
from public.membership_branches mb
where mb.membership_id=m.id
and mb.branch_id=p_branch) then
raise exception 'branch_not_allowed';
end if;
elsif exists(
select 1 from public.branches
where org_id=p_org)
and (m.scope<>'branch' or exists(
select 1
from public.membership_branches mb
where mb.membership_id=m.id)) then
raise exception 'branch_required';
end if;
if p_action='in' then
select * into r
from public.records
where org_id=p_org
and user_id=auth.uid()
and type='shift'
and clock_in is not null
and clock_out is null
order by clock_in desc
limit 1;
if found then return r; end if;
insert into public.records(
client_id,org_id,user_id,branch_id,
type,record_date,clock_in,
clock_in_client_id,photo_path,
clock_in_photo_path,lat,lng,
clock_in_lat,clock_in_lng,punched_at)
values(
p_client_id,p_org,auth.uid(),p_branch,
'shift',
(p_punched_at at time zone
coalesce(o.timezone,'America/Toronto'))::date,
p_punched_at,p_client_id,p_photo_path,
p_photo_path,p_lat,p_lng,
p_lat,p_lng,p_punched_at)
returning * into r;
return r;
end if;
select * into r
from public.records
where org_id=p_org
and user_id=auth.uid()
and type='shift'
and clock_in is not null
and clock_out is null
order by clock_in desc
limit 1
for update;
if not found then
raise exception 'no_open_shift';
end if;
if p_punched_at<r.clock_in then
raise exception 'bad_punch_time';
end if;
update public.records
set clock_out=p_punched_at,
clock_out_client_id=p_client_id,
clock_out_photo_path=p_photo_path,
clock_out_lat=p_lat,
clock_out_lng=p_lng,
photo_path=coalesce(p_photo_path,photo_path),
lat=coalesce(p_lat,lat),
lng=coalesce(p_lng,lng),
punched_at=p_punched_at,
hours=round((extract(epoch from
(p_punched_at-r.clock_in))/3600)::numeric,4)
where id=r.id
returning * into r;
return r;
end;
$$;
revoke all on function
public.clock_punch(
uuid,uuid,text,text,timestamptz,
double precision,double precision,text)
from public;
grant execute on function
public.clock_punch(
uuid,uuid,text,text,timestamptz,
double precision,double precision,text)
to authenticated;

create or replace function
public.can_set_clock_policies(
p_membership uuid)
returns boolean
language plpgsql
stable
security definer
set search_path=public
as $$
declare
m public.memberships;
caller uuid;
perms jsonb;
begin
select * into m
from public.memberships
where id=p_membership
and active;
if not found then
return false;
end if;
if exists(
select 1 from public.profiles p
where p.id=m.user_id
and coalesce(p.platform_owner,false))
then
return false;
end if;
if public.my_role(m.org_id)='manager' then
return true;
end if;
select id into caller
from public.memberships
where org_id=m.org_id
and user_id=auth.uid()
and active;
if caller is not null then
perms:=public.member_perms_org(caller);
if coalesce(
(perms->>'manage_members')::boolean,
false)
or coalesce(
(perms->>'manage_access')::boolean,
false)
then
return true;
end if;
end if;
return public.can_manage_descendant(
p_membership);
end;
$$;
revoke all on function
public.can_set_clock_policies(uuid)
from public;
grant execute on function
public.can_set_clock_policies(uuid)
to authenticated;
create or replace function
public.member_clock_policies(
p_org uuid)
returns table(
membership_id uuid,
photo_policy text,
location_policy text)
language sql
stable
security definer
set search_path=public
as $$
select m.id,m.photo_policy,
m.location_policy
from public.memberships m
where m.org_id=p_org
and m.active
and (
m.user_id=auth.uid()
or public.can_set_clock_policies(m.id))
and not exists(
select 1 from public.profiles p
where p.id=m.user_id
and coalesce(p.platform_owner,false));
$$;
revoke all on function
public.member_clock_policies(uuid)
from public;
grant execute on function
public.member_clock_policies(uuid)
to authenticated;
create or replace function
public.set_member_clock_policies(
p_membership uuid,
p_photo_policy text,
p_location_policy text)
returns table(
membership_id uuid,
photo_policy text,
location_policy text)
language plpgsql
security definer
set search_path=public
as $$
begin
if p_photo_policy not in
('required','off')
or p_location_policy not in
('required','off')
then
raise exception 'bad_clock_policy';
end if;
if not public.can_set_clock_policies(
p_membership)
then
raise exception 'not_allowed';
end if;
update public.memberships
set photo_policy=p_photo_policy,
location_policy=p_location_policy
where id=p_membership;
return query
select m.id,m.photo_policy,
m.location_policy
from public.memberships m
where m.id=p_membership;
end;
$$;
revoke all on function
public.set_member_clock_policies(
uuid,text,text)
from public;
grant execute on function
public.set_member_clock_policies(
uuid,text,text)
to authenticated;
create or replace function
public.guard_clock_policies()
returns trigger
language plpgsql
security definer
set search_path=public
as $$
begin
if auth.uid() is null then
return new;
end if;
if (
old.photo_policy is distinct from
new.photo_policy
or old.location_policy is distinct from
new.location_policy)
and not public.can_set_clock_policies(
old.id)
then
raise exception 'not_allowed';
end if;
return new;
end;
$$;
drop trigger if exists
memberships_guard_clock_policies
on public.memberships;
create trigger
memberships_guard_clock_policies
before update of
photo_policy,location_policy
on public.memberships
for each row
execute function
public.guard_clock_policies();

create or replace function
public.set_org_week_start(
p_org uuid,
p_week_start int)
returns int
language plpgsql
security definer
set search_path=public
as $$
begin
if p_week_start not in (0,1,6) then
raise exception 'bad_week_start';
end if;
if public.my_role(p_org)<>'manager' then
raise exception 'not_allowed';
end if;
update public.organizations
set payroll_rules=
coalesce(payroll_rules,'{}'::jsonb)||
jsonb_build_object(
'weekStart',p_week_start)
where id=p_org;
return p_week_start;
end;
$$;
revoke all on function
public.set_org_week_start(uuid,int)
from public;
grant execute on function
public.set_org_week_start(uuid,int)
to authenticated;

create or replace function
public.attach_clock_photo(
p_record uuid,
p_action text,
p_photo_path text)
returns public.records
language plpgsql
security definer
set search_path=public
as $$
declare
r public.records;
begin
if auth.uid() is null
or p_action not in ('in','out')
or coalesce(btrim(p_photo_path),'')=''
then
raise exception 'bad_photo_attach';
end if;
select * into r
from public.records
where id=p_record
and user_id=auth.uid()
and type='shift'
for update;
if not found then
raise exception 'not_found';
end if;
if p_photo_path not like
r.org_id::text||'/'||auth.uid()::text||'/%'
then
raise exception 'bad_photo_path';
end if;
perform set_config(
'app.clock_punch','1',true);
if p_action='in' then
update public.records
set clock_in_photo_path=p_photo_path,
photo_path=coalesce(photo_path,p_photo_path)
where id=r.id
returning * into r;
else
update public.records
set clock_out_photo_path=p_photo_path,
photo_path=p_photo_path
where id=r.id
returning * into r;
end if;
return r;
end;
$$;
revoke all on function
public.attach_clock_photo(uuid,text,text)
from public;
grant execute on function
public.attach_clock_photo(uuid,text,text)
to authenticated;
notify pgrst, 'reload schema';
commit;

-- photo-default-fix
begin;
alter table public.memberships
add column if not exists
photo_policy text not null
default 'required';
alter table public.memberships
alter column photo_policy
set default 'required';
update public.memberships
set photo_policy='required'
where photo_policy is null
or photo_policy='optional';
insert into storage.buckets
(id,name,public)
values
('clock-photos','clock-photos',false)
on conflict (id) do nothing;
drop policy if exists
clock_photos_write
on storage.objects;
create policy
clock_photos_write
on storage.objects
for insert
to authenticated
with check (
bucket_id='clock-photos'
and (storage.foldername(name))[2]
=auth.uid()::text);
drop policy if exists
clock_photos_update_own
on storage.objects;
create policy
clock_photos_update_own
on storage.objects
for update
to authenticated
using (
bucket_id='clock-photos'
and (storage.foldername(name))[2]
=auth.uid()::text)
with check (
bucket_id='clock-photos'
and (storage.foldername(name))[2]
=auth.uid()::text);
notify pgrst, 'reload schema';
commit;

begin;
insert into storage.buckets
(id,name,public)
values
('clock-photos','clock-photos',false)
on conflict (id) do nothing;
drop policy if exists
clock_photos_read
on storage.objects;
create policy
clock_photos_read
on storage.objects
for select
to authenticated
using (
bucket_id='clock-photos'
and (
(storage.foldername(name))[2]
=auth.uid()::text
or public.can_see_user(
((storage.foldername(name))[1])::uuid,
((storage.foldername(name))[2])::uuid
)
)
);
notify pgrst, 'reload schema';
commit;

begin;
drop function if exists
public.list_manual_clock(uuid);
create function
public.list_manual_clock(
p_org uuid
)
returns table (
id uuid,
membership_id uuid,
user_id uuid,
name text,
email text,
role text,
branch_id uuid,
branch_name text,
record_date date,
clock_in timestamptz,
clock_out timestamptz,
hours numeric,
manual boolean
)
language sql
stable
security definer
set search_path = public
as $$
select r.id,m.id,r.user_id,
coalesce(nullif(trim(concat_ws(
' ',p.first_name,p.last_name)),''),
p.display_name,e.email,''),
coalesce(e.email,''),m.role,
r.branch_id,coalesce(b.name,''),
r.record_date,r.clock_in,
r.clock_out,r.hours,
coalesce(r.manual,false)
from public.records r
join public.memberships m
on m.org_id = r.org_id
and m.user_id = r.user_id
and m.active
left join public.profiles p
on p.id = r.user_id
left join lateral (
select ue.email
from public.user_emails ue
where ue.user_id = r.user_id
order by ue.is_primary desc
limit 1
) e on true
left join public.branches b
on b.id = r.branch_id
where r.org_id = p_org
and r.type = 'shift'
and public.can_manual_clock(m.id)
order by r.record_date desc,
r.clock_in desc
limit 200;
$$;
revoke all on function
public.list_manual_clock(uuid)
from public;
grant execute on function
public.list_manual_clock(uuid)
to authenticated;
drop function if exists
public.update_manual_clock(
uuid,uuid,uuid,date,text,text);
create function
public.update_manual_clock(
p_id uuid,
p_membership uuid,
p_branch uuid,
p_date date,
p_in text,
p_out text
)
returns public.records
language plpgsql
security definer
set search_path = public
as $$
declare
old_row public.records;
old_member uuid;
target public.memberships;
org_row public.organizations;
tz text;
tin timestamptz;
tout timestamptz;
row_out public.records;
begin
select * into old_row
from public.records
where id = p_id
and type = 'shift';
if not found then
raise exception 'not_found';
end if;
select m.id into old_member
from public.memberships m
where m.org_id = old_row.org_id
and m.user_id = old_row.user_id
and m.active
limit 1;
if old_member is null
or not public.can_manual_clock(
old_member)
or not public.can_manual_clock(
p_membership) then
raise exception 'not_allowed';
end if;
select * into target
from public.memberships
where id = p_membership;
if target.org_id <>
old_row.org_id then
raise exception 'not_allowed';
end if;
select * into org_row
from public.organizations
where id = target.org_id;
if coalesce(org_row.blocked,false)
then raise exception 'org_blocked';
end if;
if p_branch is not null
and not exists (
select 1 from public.branches b
where b.id = p_branch
and b.org_id = target.org_id)
then raise exception 'bad_branch';
end if;
if exists (
select 1
from public.membership_branches mb
where mb.membership_id = target.id)
and not exists (
select 1
from public.membership_branches mb
where mb.membership_id = target.id
and mb.branch_id = p_branch)
then raise exception 'bad_branch';
end if;
if exists (
select 1
from public.memberships cm
join public.membership_branches mb
on mb.membership_id = cm.id
where cm.org_id = target.org_id
and cm.user_id = auth.uid()
and cm.active
and cm.role <> 'manager')
and not exists (
select 1
from public.memberships cm
join public.membership_branches mb
on mb.membership_id = cm.id
where cm.org_id = target.org_id
and cm.user_id = auth.uid()
and cm.active
and mb.branch_id = p_branch)
then raise exception 'bad_branch';
end if;
if public.manual_clock_closed(
target.org_id,old_row.record_date)
or public.manual_clock_closed(
target.org_id,p_date)
then raise exception 'month_closed';
end if;
if p_date is null
or p_in !~ '^[0-9]{1,2}:[0-9]{2}$'
or p_out !~ '^[0-9]{1,2}:[0-9]{2}$'
then raise exception 'bad_punch_time';
end if;
tz := coalesce(
nullif(org_row.timezone,''),
'America/Toronto');
tin := (p_date + p_in::time)
at time zone tz;
tout := (p_date + p_out::time)
at time zone tz;
if tout <= tin then
tout := tout + interval '1 day';
end if;
perform set_config(
'app.manual_clock','1',true);
update public.records
set user_id = target.user_id,
branch_id = p_branch,
record_date = p_date,
hours = round((extract(epoch from
(tout - tin)) / 3600)::numeric,4),
clock_in = tin,
clock_out = tout,
punched_at = tin,
manual = true
where id = p_id
and type = 'shift'
returning * into row_out;
if not found then
raise exception 'not_found';
end if;
return row_out;
end;
$$;
revoke all on function
public.update_manual_clock(
uuid,uuid,uuid,date,text,text)
from public;
grant execute on function
public.update_manual_clock(
uuid,uuid,uuid,date,text,text)
to authenticated;
drop function if exists
public.delete_manual_clock(uuid);
create function
public.delete_manual_clock(
p_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
old_row public.records;
old_member uuid;
deleted_id uuid;
begin
select * into old_row
from public.records
where id = p_id
and type = 'shift';
if not found then
raise exception 'not_found';
end if;
select m.id into old_member
from public.memberships m
where m.org_id = old_row.org_id
and m.user_id = old_row.user_id
and m.active
limit 1;
if old_member is null
or not public.can_manual_clock(
old_member) then
raise exception 'not_allowed';
end if;
if exists (
select 1
from public.organizations o
where o.id = old_row.org_id
and coalesce(o.blocked,false))
then raise exception 'org_blocked';
end if;
if public.manual_clock_closed(
old_row.org_id,
old_row.record_date)
then raise exception 'month_closed';
end if;
perform set_config(
'app.manual_clock','1',true);
delete from public.records
where id = p_id
and type = 'shift'
returning id into deleted_id;
if deleted_id is null then
raise exception 'not_found';
end if;
return deleted_id;
end;
$$;
revoke all on function
public.delete_manual_clock(uuid)
from public;
grant execute on function
public.delete_manual_clock(uuid)
to authenticated;
notify pgrst, 'reload schema';
commit;

begin;
create or replace function
public.can_report_view_member(
p_membership uuid
)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
target public.memberships;
caller public.memberships;
perms jsonb;
begin
select * into target
from public.memberships
where id = p_membership
and active;
if not found then return false;
end if;
if exists (
select 1 from public.profiles p
where p.id = target.user_id
and p.platform_owner) then
return false;
end if;
select * into caller
from public.memberships
where org_id = target.org_id
and user_id = auth.uid()
and active;
if not found then return false;
end if;
if exists (
select 1
from public.organizations o
where o.id = target.org_id
and coalesce(o.blocked,false))
then return false;
end if;
if caller.id = target.id then
return true;
end if;
if target.role = 'manager' then
return false;
end if;
if caller.role = 'manager' then
return true;
end if;
perms :=
public.member_perms_org(caller.id);
if not (
coalesce((perms ->>
'view_reports')::boolean,false)
or coalesce((perms ->>
'export_payroll')::boolean,false)
or coalesce((perms ->>
'edit_records')::boolean,false)
or coalesce((perms ->>
'delete_records')::boolean,false)
or coalesce((perms ->>
'manage_members')::boolean,false))
then return false;
end if;
if caller.scope = 'branch'
and not public.
can_manage_descendant(target.id)
and not exists (
select 1
from public.membership_branches a
join public.membership_branches b
on b.branch_id = a.branch_id
where a.membership_id = caller.id
and b.membership_id = target.id)
then return false;
end if;
if caller.scope = 'reports'
and coalesce(target.supervisor_id,
'00000000-0000-0000-0000-000000000000'::uuid)
<> auth.uid()
and not public.
can_manage_descendant(target.id)
then return false;
end if;
if caller.role in (
'assistant_manager',
'accountant','hr')
then return true;
end if;
return public.role_rank_org(
target.org_id,caller.role)
< public.role_rank_org(
target.org_id,target.role)
or public.
can_manage_descendant(target.id);
end;
$$;
revoke all on function
public.can_report_view_member(uuid)
from public;
grant execute on function
public.can_report_view_member(uuid)
to authenticated;
create or replace function
public.can_report_manage_member(
p_membership uuid
)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
target public.memberships;
caller public.memberships;
perms jsonb;
begin
if not public.
can_report_view_member(p_membership)
then return false;
end if;
select * into target
from public.memberships
where id = p_membership;
select * into caller
from public.memberships
where org_id = target.org_id
and user_id = auth.uid()
and active;
if caller.id = target.id then
return true;
end if;
if public.can_manual_clock(
p_membership) then
return true;
end if;
perms :=
public.member_perms_org(caller.id);
return (
caller.role = 'sales_manager'
or coalesce((perms ->>
'edit_records')::boolean,false)
or coalesce((perms ->>
'manage_members')::boolean,false))
and (
public.role_rank_org(
target.org_id,caller.role)
< public.role_rank_org(
target.org_id,target.role)
or public.
can_manage_descendant(target.id));
end;
$$;
revoke all on function
public.can_report_manage_member(uuid)
from public;
grant execute on function
public.can_report_manage_member(uuid)
to authenticated;
create or replace function
public.can_report_delete_member(
p_membership uuid
)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
target public.memberships;
caller public.memberships;
perms jsonb;
begin
if public.
can_report_manage_member(p_membership)
then return true;
end if;
if not public.
can_report_view_member(p_membership)
then return false;
end if;
select * into target
from public.memberships
where id = p_membership;
select * into caller
from public.memberships
where org_id = target.org_id
and user_id = auth.uid()
and active;
perms :=
public.member_perms_org(caller.id);
return coalesce((perms ->>
'delete_records')::boolean,false)
and (
public.role_rank_org(
target.org_id,caller.role)
< public.role_rank_org(
target.org_id,target.role)
or public.
can_manage_descendant(target.id));
end;
$$;
revoke all on function
public.can_report_delete_member(uuid)
from public;
grant execute on function
public.can_report_delete_member(uuid)
to authenticated;
drop function if exists
public.report_people(uuid);
create function
public.report_people(p_org uuid)
returns table (
membership_id uuid,
user_id uuid,
name text,
email text,
role text,
scope text,
branch_ids uuid[],
is_self boolean,
can_manage boolean,
can_delete boolean,
pay_settings jsonb
)
language sql
stable
security definer
set search_path = public
as $$
select m.id,m.user_id,
coalesce(nullif(trim(concat_ws(
' ',p.first_name,p.last_name)),''),
p.display_name,e.email,''),
coalesce(e.email,''),m.role,
coalesce(m.scope,'all'),
coalesce((
select array_agg(mb.branch_id)
from public.membership_branches mb
where mb.membership_id = m.id
),'{}'::uuid[]),
m.user_id = auth.uid(),
public.
can_report_manage_member(m.id),
public.
can_report_delete_member(m.id),
case when m.user_id = auth.uid()
or public.my_role(p_org) = 'manager'
or coalesce((
public.member_perms_org((
select cm.id
from public.memberships cm
where cm.org_id = p_org
and cm.user_id = auth.uid()
and cm.active
limit 1)) ->>
'view_reports')::boolean,false)
or coalesce((
public.member_perms_org((
select cm.id
from public.memberships cm
where cm.org_id = p_org
and cm.user_id = auth.uid()
and cm.active
limit 1)) ->>
'export_payroll')::boolean,false)
or public.
can_edit_financial_member(m.id)
then m.pay_settings end
from public.memberships m
left join public.profiles p
on p.id = m.user_id
left join lateral (
select ue.email
from public.user_emails ue
where ue.user_id = m.user_id
order by ue.is_primary desc
limit 1
) e on true
where m.org_id = p_org
and m.active
and public.
can_report_view_member(m.id)
order by
(m.user_id = auth.uid()) desc,
public.role_rank_org(p_org,m.role),
3,4;
$$;
revoke all on function
public.report_people(uuid)
from public;
grant execute on function
public.report_people(uuid)
to authenticated;
drop function if exists
public.report_person_records(
uuid,date,date);
create function
public.report_person_records(
p_membership uuid,
p_from date,
p_to date
)
returns setof public.records
language plpgsql
stable
security definer
set search_path = public
as $$
declare
target public.memberships;
begin
if not public.
can_report_view_member(p_membership)
then raise exception 'not_allowed';
end if;
select * into target
from public.memberships
where id = p_membership;
return query
select r.*
from public.records r
where r.org_id = target.org_id
and r.user_id = target.user_id
and r.record_date >= p_from
and r.record_date <= p_to
order by r.record_date,r.created_at;
end;
$$;
revoke all on function
public.report_person_records(
uuid,date,date)
from public;
grant execute on function
public.report_person_records(
uuid,date,date)
to authenticated;
create or replace function
public.report_sale_branch_ok(
p_membership uuid,
p_branch uuid
)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
target public.memberships;
caller public.memberships;
begin
select * into target
from public.memberships
where id = p_membership;
select * into caller
from public.memberships
where org_id = target.org_id
and user_id = auth.uid()
and active;
if p_branch is null then
return not exists (
select 1 from public.branches b
where b.org_id = target.org_id);
end if;
if not exists (
select 1 from public.branches b
where b.id = p_branch
and b.org_id = target.org_id)
then return false;
end if;
if target.scope = 'branch'
and not exists (
select 1
from public.membership_branches mb
where mb.membership_id = target.id
and mb.branch_id = p_branch)
then return false;
end if;
if caller.role <> 'manager'
and caller.scope = 'branch'
and not exists (
select 1
from public.membership_branches mb
where mb.membership_id = caller.id
and mb.branch_id = p_branch)
then return false;
end if;
return true;
end;
$$;
revoke all on function
public.report_sale_branch_ok(
uuid,uuid)
from public;
grant execute on function
public.report_sale_branch_ok(
uuid,uuid)
to authenticated;
drop function if exists
public.save_report_sale(
uuid,uuid,uuid,date,text,
numeric,boolean);
create function
public.save_report_sale(
p_id uuid,
p_membership uuid,
p_branch uuid,
p_date date,
p_invoice text,
p_amount numeric,
p_cash boolean
)
returns public.records
language plpgsql
security definer
set search_path = public
as $$
declare
target public.memberships;
old_row public.records;
row_out public.records;
begin
if not public.
can_report_manage_member(p_membership)
then raise exception 'not_allowed';
end if;
select * into target
from public.memberships
where id = p_membership;
if p_date is null
or p_amount is null
or p_amount <= 0
or p_cash is null
or length(coalesce(
p_invoice,'')) > 100
or not public.
report_sale_branch_ok(
p_membership,p_branch)
then raise exception 'invalid_sale';
end if;
if exists (
select 1
from public.closed_months c
where c.org_id = target.org_id
and c.month =
to_char(p_date,'YYYY-MM'))
and public.my_role(target.org_id)
not in ('manager','sales_manager')
then raise exception 'month_closed';
end if;
perform set_config(
'app.own_sale','1',true);
if p_id is null then
insert into public.records (
client_id,org_id,user_id,branch_id,
type,record_date,invoice,amount,cash)
values (
'sale:' || gen_random_uuid()::text,
target.org_id,target.user_id,p_branch,
'sale',p_date,
nullif(trim(coalesce(
p_invoice,'')),''),
p_amount,p_cash)
returning * into row_out;
return row_out;
end if;
select * into old_row
from public.records
where id = p_id
and type = 'sale';
if not found
or old_row.org_id <> target.org_id
or old_row.user_id <> target.user_id
then raise exception 'not_found';
end if;
if exists (
select 1
from public.closed_months c
where c.org_id = target.org_id
and c.month = to_char(
old_row.record_date,'YYYY-MM'))
and public.my_role(target.org_id)
not in ('manager','sales_manager')
then raise exception 'month_closed';
end if;
update public.records
set branch_id = p_branch,
record_date = p_date,
invoice =
nullif(trim(coalesce(
p_invoice,'')),''),
amount = p_amount,
cash = p_cash
where id = p_id
and type = 'sale'
returning * into row_out;
return row_out;
end;
$$;
revoke all on function
public.save_report_sale(
uuid,uuid,uuid,date,text,
numeric,boolean)
from public;
grant execute on function
public.save_report_sale(
uuid,uuid,uuid,date,text,
numeric,boolean)
to authenticated;
drop function if exists
public.delete_report_sale(uuid);
create function
public.delete_report_sale(p_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
old_row public.records;
target_id uuid;
deleted_id uuid;
begin
select * into old_row
from public.records
where id = p_id
and type = 'sale';
if not found then
raise exception 'not_found';
end if;
select m.id into target_id
from public.memberships m
where m.org_id = old_row.org_id
and m.user_id = old_row.user_id
and m.active
limit 1;
if target_id is null
or not public.
can_report_delete_member(target_id)
then raise exception 'not_allowed';
end if;
if exists (
select 1
from public.closed_months c
where c.org_id = old_row.org_id
and c.month = to_char(
old_row.record_date,'YYYY-MM'))
and public.my_role(old_row.org_id)
not in ('manager','sales_manager')
then raise exception 'month_closed';
end if;
perform set_config(
'app.own_sale','1',true);
delete from public.records
where id = p_id
and type = 'sale'
returning id into deleted_id;
return deleted_id;
end;
$$;
revoke all on function
public.delete_report_sale(uuid)
from public;
grant execute on function
public.delete_report_sale(uuid)
to authenticated;
drop policy if exists
clock_photos_read
on storage.objects;
create policy
clock_photos_read
on storage.objects
for select
to authenticated
using (
bucket_id = 'clock-photos'
and (
(storage.foldername(name))[2]
= auth.uid()::text
or public.can_see_user(
((storage.foldername(name))[1])::uuid,
((storage.foldername(name))[2])::uuid)
or exists (
select 1
from public.memberships m
where m.org_id =
((storage.foldername(name))[1])::uuid
and m.user_id =
((storage.foldername(name))[2])::uuid
and m.active
and public.
can_report_view_member(m.id))
)
);
notify pgrst, 'reload schema';
commit;

begin;
alter table public.records
add column if not exists
commission_pct numeric;
create or replace function
public.sale_commission_cap(
p_org uuid,
p_user uuid
)
returns numeric
language sql
stable
security definer
set search_path = public
as $$
select greatest(0,coalesce((
select (m.pay_settings ->>
'percent')::numeric
from public.memberships m
where m.org_id = p_org
and m.user_id = p_user
and m.active
limit 1),0));
$$;
revoke all on function
public.sale_commission_cap(uuid,uuid)
from public;
grant execute on function
public.sale_commission_cap(uuid,uuid)
to authenticated;
create or replace function
public.guard_own_sale()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
v_row public.records;
v_closed boolean;
begin
v_row := coalesce(new, old);
if auth.uid() is null
or coalesce(current_setting(
'app.delete_user',true),'') = '1'
or v_row.type <> 'sale'
or v_row.org_id is null
or v_row.user_id
is distinct from auth.uid() then
return v_row;
end if;
if tg_op = 'UPDATE' and (
new.id <> old.id
or new.user_id <> old.user_id
or new.org_id <> old.org_id
or new.type <> old.type
) then
raise exception 'sale is fixed'
using errcode = '42501';
end if;
select exists (
select 1
from public.closed_months c
where c.org_id = v_row.org_id
and c.month =
to_char(v_row.record_date, 'YYYY-MM')
) into v_closed;
if v_closed and public.my_role(
v_row.org_id
) not in ('manager', 'sales_manager')
then
raise exception 'sale month is closed'
using errcode = '42501';
end if;
if tg_op = 'DELETE' then
return old;
end if;
if new.amount is null
or new.amount <= 0
or new.cash is null
or length(coalesce(
new.invoice, '')) > 100
or not public.is_member(new.org_id)
or not public.can_use_sale_branch(
new.org_id, new.branch_id
) then
raise exception 'invalid own sale'
using errcode = '42501';
end if;
return new;
end;
$$;
drop trigger if exists
guard_own_sale on public.records;
create trigger guard_own_sale
before insert or update or delete
on public.records
for each row
execute function
public.guard_own_sale();
do $$
begin
perform set_config(
'app.own_sale','1',true);
end
$$;
update public.records r
set commission_pct =
public.sale_commission_cap(
r.org_id,r.user_id)
where r.type = 'sale'
and r.org_id is not null
and r.commission_pct is null;
create or replace function
public.guard_sale_commission_cap()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
v_cap numeric;
begin
if new.type <> 'sale'
or new.org_id is null then
return new;
end if;
v_cap := public.
sale_commission_cap(
new.org_id,new.user_id);
if new.commission_pct is null then
new.commission_pct := v_cap;
return new;
end if;
if tg_op = 'UPDATE'
and new.commission_pct
is not distinct from
old.commission_pct then
return new;
end if;
if new.commission_pct < 0
or new.commission_pct > v_cap then
raise exception
'commission_above_cap'
using errcode = '42501';
end if;
return new;
end;
$$;
drop trigger if exists
guard_sale_commission_cap
on public.records;
create trigger
guard_sale_commission_cap
before insert or update
on public.records
for each row
execute function
public.guard_sale_commission_cap();
drop function if exists
public.report_people(uuid);
create function
public.report_people(p_org uuid)
returns table (
membership_id uuid,
user_id uuid,
name text,
email text,
role text,
scope text,
branch_ids uuid[],
is_self boolean,
can_manage boolean,
can_delete boolean,
pay_settings jsonb,
commission_cap numeric
)
language sql
stable
security definer
set search_path = public
as $$
select m.id,m.user_id,
coalesce(nullif(trim(concat_ws(
' ',p.first_name,p.last_name)),''),
p.display_name,e.email,''),
coalesce(e.email,''),m.role,
coalesce(m.scope,'all'),
coalesce((
select array_agg(mb.branch_id)
from public.membership_branches mb
where mb.membership_id = m.id
),'{}'::uuid[]),
m.user_id = auth.uid(),
public.
can_report_manage_member(m.id),
public.
can_report_delete_member(m.id),
case when m.user_id = auth.uid()
or public.my_role(p_org) = 'manager'
or coalesce((
public.member_perms_org((
select cm.id
from public.memberships cm
where cm.org_id = p_org
and cm.user_id = auth.uid()
and cm.active
limit 1)) ->>
'view_reports')::boolean,false)
or coalesce((
public.member_perms_org((
select cm.id
from public.memberships cm
where cm.org_id = p_org
and cm.user_id = auth.uid()
and cm.active
limit 1)) ->>
'export_payroll')::boolean,false)
or public.
can_edit_financial_member(m.id)
then m.pay_settings end,
public.sale_commission_cap(
p_org,m.user_id)
from public.memberships m
left join public.profiles p
on p.id = m.user_id
left join lateral (
select ue.email
from public.user_emails ue
where ue.user_id = m.user_id
order by ue.is_primary desc
limit 1
) e on true
where m.org_id = p_org
and m.active
and public.
can_report_view_member(m.id)
order by
(m.user_id = auth.uid()) desc,
public.role_rank_org(p_org,m.role),
3,4;
$$;
revoke all on function
public.report_people(uuid)
from public;
grant execute on function
public.report_people(uuid)
to authenticated;
drop function if exists
public.save_report_sale(
uuid,uuid,uuid,date,text,
numeric,boolean,numeric);
create function
public.save_report_sale(
p_id uuid,
p_membership uuid,
p_branch uuid,
p_date date,
p_invoice text,
p_amount numeric,
p_cash boolean,
p_commission_pct numeric
)
returns public.records
language plpgsql
security definer
set search_path = public
as $$
declare
target public.memberships;
old_row public.records;
row_out public.records;
v_cap numeric;
begin
if not public.
can_report_manage_member(p_membership)
then raise exception 'not_allowed';
end if;
select * into target
from public.memberships
where id = p_membership;
v_cap := public.
sale_commission_cap(
target.org_id,target.user_id);
if p_date is null
or p_amount is null
or p_amount <= 0
or p_cash is null
or p_commission_pct is null
or p_commission_pct < 0
or p_commission_pct > v_cap
or length(coalesce(
p_invoice,'')) > 100
or not public.
report_sale_branch_ok(
p_membership,p_branch)
then raise exception 'invalid_sale';
end if;
if exists (
select 1
from public.closed_months c
where c.org_id = target.org_id
and c.month =
to_char(p_date,'YYYY-MM'))
and public.my_role(target.org_id)
not in ('manager','sales_manager')
then raise exception 'month_closed';
end if;
perform set_config(
'app.own_sale','1',true);
if p_id is null then
insert into public.records (
client_id,org_id,user_id,branch_id,
type,record_date,invoice,amount,cash,
commission_pct)
values (
'sale:' || gen_random_uuid()::text,
target.org_id,target.user_id,p_branch,
'sale',p_date,
nullif(trim(coalesce(
p_invoice,'')),''),
p_amount,p_cash,p_commission_pct)
returning * into row_out;
return row_out;
end if;
select * into old_row
from public.records
where id = p_id
and type = 'sale';
if not found
or old_row.org_id <> target.org_id
or old_row.user_id <> target.user_id
then raise exception 'not_found';
end if;
if exists (
select 1
from public.closed_months c
where c.org_id = target.org_id
and c.month = to_char(
old_row.record_date,'YYYY-MM'))
and public.my_role(target.org_id)
not in ('manager','sales_manager')
then raise exception 'month_closed';
end if;
update public.records
set branch_id = p_branch,
record_date = p_date,
invoice =
nullif(trim(coalesce(
p_invoice,'')),''),
amount = p_amount,
cash = p_cash,
commission_pct = p_commission_pct
where id = p_id
and type = 'sale'
returning * into row_out;
return row_out;
end;
$$;
revoke all on function
public.save_report_sale(
uuid,uuid,uuid,date,text,
numeric,boolean,numeric)
from public;
grant execute on function
public.save_report_sale(
uuid,uuid,uuid,date,text,
numeric,boolean,numeric)
to authenticated;
create or replace function
public.save_report_sale(
p_id uuid,
p_membership uuid,
p_branch uuid,
p_date date,
p_invoice text,
p_amount numeric,
p_cash boolean
)
returns public.records
language sql
security definer
set search_path = public
as $$
select public.save_report_sale(
p_id,p_membership,p_branch,p_date,
p_invoice,p_amount,p_cash,
public.sale_commission_cap(
(select org_id
from public.memberships
where id = p_membership),
(select user_id
from public.memberships
where id = p_membership)));
$$;
revoke all on function
public.save_report_sale(
uuid,uuid,uuid,date,text,
numeric,boolean)
from public;
grant execute on function
public.save_report_sale(
uuid,uuid,uuid,date,text,
numeric,boolean)
to authenticated;
notify pgrst, 'reload schema';
commit;
begin;
create or replace function
public.save_report_manual_clock(
p_membership uuid,
p_branch uuid,
p_date date,
p_in text,
p_out text
)
returns public.records
language plpgsql
security definer
set search_path = public
as $$
declare
target public.memberships;
row_out public.records;
begin
select * into target
from public.memberships
where id = p_membership
and active;
if not found
or not public.can_report_manage_member(
p_membership)
or not public.can_manual_clock(
p_membership) then
raise exception 'not_allowed';
end if;
row_out := public.save_manual_clock(
p_membership,p_branch,p_date,p_in,p_out);
if row_out.org_id <> target.org_id
or row_out.user_id <> target.user_id then
raise exception 'selected_person_mismatch';
end if;
return row_out;
end;
$$;
revoke all on function
public.save_report_manual_clock(
uuid,uuid,date,text,text)
from public;
grant execute on function
public.save_report_manual_clock(
uuid,uuid,date,text,text)
to authenticated;
create or replace function
public.update_report_manual_clock(
p_id uuid,
p_membership uuid,
p_branch uuid,
p_date date,
p_in text,
p_out text
)
returns public.records
language plpgsql
security definer
set search_path = public
as $$
declare
target public.memberships;
old_row public.records;
row_out public.records;
begin
select * into target
from public.memberships
where id = p_membership
and active;
select * into old_row
from public.records
where id = p_id
and type = 'shift';
if target.id is null
or old_row.id is null
or old_row.org_id <> target.org_id
or old_row.user_id <> target.user_id
or not public.can_report_manage_member(
p_membership)
or not public.can_manual_clock(
p_membership) then
raise exception 'not_allowed';
end if;
row_out := public.update_manual_clock(
p_id,p_membership,p_branch,
p_date,p_in,p_out);
if row_out.org_id <> target.org_id
or row_out.user_id <> target.user_id then
raise exception 'selected_person_mismatch';
end if;
return row_out;
end;
$$;
revoke all on function
public.update_report_manual_clock(
uuid,uuid,uuid,date,text,text)
from public;
grant execute on function
public.update_report_manual_clock(
uuid,uuid,uuid,date,text,text)
to authenticated;
notify pgrst, 'reload schema';
commit;
begin;
alter table public.records
add column if not exists
recorded_by uuid
references public.profiles(id)
on delete set null;
alter table public.records
add column if not exists
updated_by uuid
references public.profiles(id)
on delete set null;
update public.records
set recorded_by = user_id
where recorded_by is null
and not coalesce(manual,false);
create or replace function
public.set_record_actor()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
if tg_op = 'INSERT' then
new.recorded_by := coalesce(
new.recorded_by,auth.uid(),new.user_id);
new.updated_by := coalesce(
auth.uid(),new.recorded_by);
else
new.recorded_by := coalesce(
old.recorded_by,new.recorded_by);
if auth.uid() is not null then
new.updated_by := auth.uid();
end if;
end if;
return new;
end;
$$;
drop trigger if exists
records_set_actor
on public.records;
create trigger records_set_actor
before insert or update
on public.records
for each row execute function
public.set_record_actor();
drop function if exists
public.list_manual_clock(uuid);
create function
public.list_manual_clock(
p_org uuid
)
returns table (
id uuid,
membership_id uuid,
user_id uuid,
name text,
email text,
role text,
branch_id uuid,
branch_name text,
record_date date,
clock_in timestamptz,
clock_out timestamptz,
hours numeric,
manual boolean,
recorded_by uuid,
recorded_by_name text,
recorded_by_email text,
updated_by uuid,
updated_by_name text,
updated_by_email text
)
language sql
stable
security definer
set search_path = public
as $$
select r.id,m.id,r.user_id,
coalesce(nullif(trim(concat_ws(
' ',p.first_name,p.last_name)),''),
p.display_name,e.email,''),
coalesce(e.email,''),m.role,
r.branch_id,coalesce(b.name,''),
r.record_date,r.clock_in,
r.clock_out,r.hours,
coalesce(r.manual,false),
r.recorded_by,
coalesce(nullif(trim(concat_ws(
' ',rp.first_name,rp.last_name)),''),
rp.display_name,re.email,''),
coalesce(re.email,''),
r.updated_by,
coalesce(nullif(trim(concat_ws(
' ',up.first_name,up.last_name)),''),
up.display_name,ue.email,''),
coalesce(ue.email,'')
from public.records r
join public.memberships m
on m.org_id = r.org_id
and m.user_id = r.user_id
and m.active
left join public.profiles p
on p.id = r.user_id
left join lateral (
select ue2.email
from public.user_emails ue2
where ue2.user_id = r.user_id
order by ue2.is_primary desc
limit 1
) e on true
left join public.profiles rp
on rp.id = r.recorded_by
left join lateral (
select ue3.email
from public.user_emails ue3
where ue3.user_id = r.recorded_by
order by ue3.is_primary desc
limit 1
) re on true
left join public.profiles up
on up.id = r.updated_by
left join lateral (
select ue4.email
from public.user_emails ue4
where ue4.user_id = r.updated_by
order by ue4.is_primary desc
limit 1
) ue on true
left join public.branches b
on b.id = r.branch_id
where r.org_id = p_org
and r.type = 'shift'
and public.can_manual_clock(m.id)
order by r.record_date desc,
r.clock_in desc
limit 200;
$$;
revoke all on function
public.list_manual_clock(uuid)
from public;
grant execute on function
public.list_manual_clock(uuid)
to authenticated;
notify pgrst, 'reload schema';
commit;
begin;
alter table public.records
add column if not exists
recurring boolean not null
default false;
drop function if exists
public.list_report_pay_items(
uuid, uuid);
create function
public.list_report_pay_items(
p_org uuid,
p_membership uuid
)
returns table (
id uuid,
membership_id uuid,
user_id uuid,
type text,
title text,
amount numeric,
record_date date,
recurring boolean
)
language sql
stable
security definer
set search_path = public
as $$
select
r.id, m.id, r.user_id,
r.type, r.title, r.amount,
r.record_date, r.recurring
from public.records r
join public.memberships m
on m.id = p_membership
and m.org_id = r.org_id
and m.user_id = r.user_id
and m.active
where r.org_id = p_org
and r.type in
('deduction', 'addition')
and public.
can_manage_pay_items(m.id)
order by
r.record_date desc, r.title;
$$;
revoke all on function
public.list_report_pay_items(
uuid, uuid)
from public;
grant execute on function
public.list_report_pay_items(
uuid, uuid)
to authenticated;
notify pgrst, 'reload schema';
commit;
begin;
alter table public.records
add column if not exists
total_amount numeric;
alter table public.records
add column if not exists
installment_count integer;
alter table public.records
drop constraint if exists
records_total_amount_check;
alter table public.records
add constraint
records_total_amount_check
check (
total_amount is null
or (
total_amount > 0
and recurring
)
);
alter table public.records
drop constraint if exists
records_installments_check;
alter table public.records
add constraint
records_installments_check
check (
installment_count is null
or (
installment_count > 0
and recurring
and total_amount is not null
)
);
drop function if exists
public.list_pay_items(uuid);
create function
public.list_pay_items(
p_org uuid
)
returns table (
id uuid,
membership_id uuid,
user_id uuid,
type text,
title text,
amount numeric,
record_date date,
recurring boolean,
total_amount numeric,
installment_count integer
)
language sql
stable
security definer
set search_path = public
as $$
select
r.id, m.id, r.user_id,
r.type, r.title, r.amount,
r.record_date, r.recurring,
r.total_amount,
r.installment_count
from public.records r
join public.memberships m
on m.org_id = r.org_id
and m.user_id = r.user_id
and m.active
where r.org_id = p_org
and r.type in
('deduction', 'addition')
and public.
can_manage_pay_items(m.id)
order by
r.record_date desc, r.title;
$$;
revoke all on function
public.list_pay_items(uuid)
from public;
grant execute on function
public.list_pay_items(uuid)
to authenticated;
drop function if exists
public.list_report_pay_items(
uuid, uuid);
create function
public.list_report_pay_items(
p_org uuid,
p_membership uuid
)
returns table (
id uuid,
membership_id uuid,
user_id uuid,
type text,
title text,
amount numeric,
record_date date,
recurring boolean,
total_amount numeric,
installment_count integer
)
language sql
stable
security definer
set search_path = public
as $$
select
r.id, m.id, r.user_id,
r.type, r.title, r.amount,
r.record_date, r.recurring,
r.total_amount,
r.installment_count
from public.records r
join public.memberships m
on m.id = p_membership
and m.org_id = r.org_id
and m.user_id = r.user_id
and m.active
where r.org_id = p_org
and r.type in
('deduction', 'addition')
and public.
can_manage_pay_items(m.id)
order by
r.record_date desc, r.title;
$$;
revoke all on function
public.list_report_pay_items(
uuid, uuid)
from public;
grant execute on function
public.list_report_pay_items(
uuid, uuid)
to authenticated;
drop function if exists
public.save_pay_item(
uuid, uuid, text, text,
numeric, date, boolean);
drop function if exists
public.save_pay_item(
uuid, uuid, text, text,
numeric, date, boolean,
numeric, integer);
create or replace function
public.save_pay_item(
p_id uuid,
p_membership uuid,
p_type text,
p_title text,
p_amount numeric,
p_date date,
p_recurring boolean,
p_total_amount numeric,
p_installment_count integer
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
target public.memberships;
saved uuid;
old_row public.records;
begin
if p_type not in
('deduction', 'addition')
or coalesce(
btrim(p_title), '') = ''
or length(btrim(p_title)) > 120
or p_amount is null
or p_amount <= 0
or p_date is null
or (
p_total_amount is not null
and (
p_total_amount <= 0
or not coalesce(
p_recurring, false)
)
)
or (
p_installment_count is not null
and (
p_installment_count <= 0
or p_total_amount is null
or not coalesce(
p_recurring, false)
)
)
then
raise exception 'bad_pay_item'
using errcode = '22023';
end if;
if not public.
can_manage_pay_items(
p_membership)
then
raise exception 'not_allowed'
using errcode = '42501';
end if;
select * into target
from public.memberships
where id = p_membership
and active;
if public.pay_item_closed(
target.org_id, p_date)
then
raise exception 'month_closed'
using errcode = '42501';
end if;
if p_id is null then
insert into public.records (
client_id, org_id, user_id,
type, record_date, amount,
title, recurring,
total_amount,
installment_count)
values (
'pay:' ||
gen_random_uuid()::text,
target.org_id,
target.user_id, p_type,
p_date, p_amount,
btrim(p_title),
coalesce(p_recurring, false),
case
when coalesce(
p_recurring, false)
then p_total_amount
else null
end,
case
when coalesce(
p_recurring, false)
then p_installment_count
else null
end)
returning id into saved;
else
select * into old_row
from public.records
where id = p_id
and org_id = target.org_id
and user_id = target.user_id
and type in
('deduction', 'addition');
if not found
or public.pay_item_closed(
old_row.org_id,
old_row.record_date)
then
raise exception 'not_found'
using errcode = '42501';
end if;
update public.records
set type = p_type,
title = btrim(p_title),
amount = p_amount,
record_date = p_date,
recurring =
coalesce(p_recurring, false),
total_amount = case
when coalesce(
p_recurring, false)
then p_total_amount
else null
end,
installment_count = case
when coalesce(
p_recurring, false)
then p_installment_count
else null
end
where id = p_id
returning id into saved;
end if;
return saved;
end;
$$;
revoke all on function
public.save_pay_item(
uuid, uuid, text, text,
numeric, date, boolean,
numeric, integer)
from public;
grant execute on function
public.save_pay_item(
uuid, uuid, text, text,
numeric, date, boolean,
numeric, integer)
to authenticated;
notify pgrst, 'reload schema';
commit;

-- ورژن 3.72 / DEV 1.85: organization isolation for invitee
-- memberships. A non-program-manager sees, edits and removes only
-- the membership in the organization they invited into / manage;
-- other organizations of the same person are hidden and the server
-- rejects removing them. Program manager (is_owner) unchanged.
-- Run once in Supabase SQL Editor; idempotent.

begin;

create or replace function public.my_invitee_link_orgs(p_link uuid)
returns table (membership_id uuid, org_id uuid, org_name text,
               role text, status text)
language plpgsql security definer set search_path = public
as $$
declare l public.invitee_links%rowtype;
begin
  l := public.my_invitee_link(p_link);
  return query
  select m.id, o.id, o.name, m.role, m.status
  from public.memberships m
  join public.organizations o on o.id = m.org_id
  where m.user_id = l.invitee_id
    and (public.is_owner() or m.org_id = l.org_id)
  order by o.name;
end;
$$;
grant execute on function public.my_invitee_link_orgs(uuid) to authenticated;

create or replace function public.remove_invitee_link_org(
  p_link uuid, p_target_membership uuid)
returns void
language plpgsql security definer set search_path = public
as $$
declare l public.invitee_links%rowtype;
        t public.memberships%rowtype;
begin
  l := public.my_invitee_link(p_link);
  select * into t from public.memberships where id = p_target_membership;
  if not found or t.user_id <> l.invitee_id then
    raise exception 'Not found';
  end if;
  if not public.is_owner() and t.org_id <> l.org_id then
    raise exception 'Not allowed';
  end if;
  if t.role = 'manager' then
    update public.organizations set manager_id = null
    where id = t.org_id and manager_id = l.invitee_id;
  end if;
  delete from public.memberships where id = t.id;
end;
$$;
grant execute on function public.remove_invitee_link_org(uuid, uuid) to authenticated;

create or replace function public.descendant_member_orgs(p_membership uuid)
returns table (membership_id uuid, org_id uuid, org_name text,
               role text, status text)
language sql stable security definer set search_path = public
as $$
  select m.id, m.org_id, o.name, m.role, coalesce(m.status, 'active')
  from public.memberships m
  join public.organizations o on o.id = m.org_id
  join public.memberships anchor on anchor.id = p_membership
  where public.can_manage_descendant(p_membership)
    and m.user_id = anchor.user_id
    and (public.is_owner() or m.org_id = anchor.org_id)
  order by o.name;
$$;
revoke all on function public.descendant_member_orgs(uuid) from public;
grant execute on function public.descendant_member_orgs(uuid) to authenticated;

create or replace function public.remove_descendant_org(
  p_membership uuid, p_target_membership uuid)
returns void
language plpgsql security definer set search_path = public
as $$
declare anchor public.memberships%rowtype;
        t public.memberships%rowtype;
begin
  if not public.can_manage_descendant(p_membership) then
    raise exception 'Not allowed';
  end if;
  select * into anchor from public.memberships where id = p_membership;
  select * into t from public.memberships where id = p_target_membership;
  if not found or t.user_id <> anchor.user_id then
    raise exception 'Not found';
  end if;
  if not public.is_owner() and t.org_id <> anchor.org_id then
    raise exception 'Not allowed';
  end if;
  if t.role = 'manager' then
    update public.organizations set manager_id = null
    where id = t.org_id and manager_id = t.user_id;
  end if;
  delete from public.memberships where id = t.id;
end;
$$;
revoke all on function public.remove_descendant_org(uuid, uuid) from public;
grant execute on function public.remove_descendant_org(uuid, uuid) to authenticated;


-- update_my_invitee_link: edit only the link organization's
-- membership for non-program-managers.
create or replace function
public.update_my_invitee_link(
p_link uuid,
p_first_name text,
p_last_name text,
p_email text,
p_role text,
p_branch uuid,
p_branch_set boolean)
returns void
as $$
declare
l public.invitee_links%rowtype;
v_email text :=
lower(btrim(coalesce(
p_email, '')));
m public.memberships%rowtype;
begin
l := public.my_invitee_link(
p_link);
if l.org_id is not null
and not public.valid_org_role(
l.org_id,
p_role
) then
raise exception 'Bad role';
end if;
if l.org_id is null
and p_role like 'custom:%' then
raise exception 'Bad role';
end if;
if p_role = 'manager'
and not public.is_owner()
then
raise exception 'Not allowed';
end if;
if v_email !~
'^[^@\s]+@[^@\s]+\.[^@\s]+$'
then
raise exception 'Bad email';
end if;
if exists (
select 1
from public.invitee_links x
where x.inviter_id =
auth.uid()
and x.id <> l.id
and lower(x.email) =
v_email) then
raise exception 'Duplicate';
end if;
update public.invitee_links
set email = v_email,
invitee_name = btrim(
coalesce(p_first_name, '')
|| ' ' ||
coalesce(p_last_name, '')),
role = p_role,
updated_at = now()
where id = l.id;
update public.invitations
set email = v_email::citext,
role = p_role
where invited_by = auth.uid()
and (l.org_id is null or org_id = l.org_id)
and lower(email::text) =
lower(l.email)
and status = 'pending';
if l.invitee_id is null then
return;
end if;
if exists (
select 1
from public.user_emails e
where e.email =
v_email::citext
and e.user_id <>
l.invitee_id) then
raise exception 'Duplicate';
end if;
insert into public.profiles (
id, first_name,
last_name, display_name)
values (
l.invitee_id,
coalesce(p_first_name, ''),
coalesce(p_last_name, ''),
btrim(coalesce(
p_first_name, '')
|| ' ' || coalesce(
p_last_name, '')))
on conflict (id) do update
set first_name =
excluded.first_name,
last_name =
excluded.last_name,
display_name =
excluded.display_name;
update public.user_emails
set is_primary = false
where user_id =
l.invitee_id
and email <>
v_email::citext;
insert into
public.user_emails (
user_id, email,
is_primary)
values (
l.invitee_id,
v_email::citext, true)
on conflict (email)
do update set
is_primary = true;
select * into m
from public.memberships
where user_id =
l.invitee_id
and (public.is_owner() or org_id = l.org_id)
order by case
when invited_by =
auth.uid() then 0
else 1 end, role
limit 1;
if found then
if p_branch is not null
and not exists (
select 1
from public.branches b
where b.id = p_branch
and b.org_id = m.org_id)
then
raise exception 'Bad branch';
end if;
update public.memberships
set role = p_role,
scope = case
when p_role in (
'manager',
'sales_manager',
'accountant')
or coalesce(
(
public.role_perms_org(
m.org_id,
p_role
) ->> 'view_members'
)::boolean,
false
)
or coalesce(
(
public.role_perms_org(
m.org_id,
p_role
) ->> 'view_reports'
)::boolean,
false
)
or coalesce(
(
public.role_perms_org(
m.org_id,
p_role
) ->> 'export_payroll'
)::boolean,
false
)
then 'all'
when p_branch_set
and p_branch is not null
then 'branch'
when p_branch_set
then 'self'
else scope end
where id = m.id;
if p_branch_set then
delete from
public.membership_branches
where membership_id = m.id;
end if;
if p_branch_set
and p_branch is not null then
insert into
public.membership_branches
(membership_id, branch_id)
values (m.id, p_branch)
on conflict do nothing;
end if;
if p_role = 'manager' then
update
public.organizations
set manager_id =
l.invitee_id
where id = m.org_id;
elsif m.role = 'manager'
then
update
public.organizations
set manager_id = null
where id = m.org_id
and manager_id =
l.invitee_id;
end if;
end if;
end;
$$
language plpgsql
security definer
set search_path = public;
grant execute on function
public.update_my_invitee_link(
uuid, text, text,
text, text, uuid,
boolean)
to authenticated;

-- my_all_invitees: org_names only the link organization for
-- non-program-managers (was: every organization of the person).
drop function if exists
public.my_all_invitees();
create function
public.my_all_invitees()
returns table (
id uuid,
user_id uuid,
email text,
first_name text,
last_name text,
display_name text,
invitee_name text,
role text,
status text,
blocked boolean,
org_names text,
last_org_name text,
membership_id uuid,
membership_org_id uuid,
branch_id uuid,
branch_ids uuid[],
pending_count bigint,
can_invite_override boolean,
pay_settings jsonb
)
language plpgsql
security definer
set search_path = public
as $$
declare
v_email text := lower(
coalesce(auth.jwt() ->> 'email', '')
);
begin
if v_email = '' then
select lower(au.email)
into v_email
from auth.users au
where au.id = auth.uid();
v_email := coalesce(v_email, '');
end if;
perform
public.claim_my_invitee_links();
update public.invitations i
set invited_by = o.created_by,
invited_by_email = lower(u.email)
from public.organizations o
join auth.users u
on u.id = o.created_by
where i.org_id = o.id
and i.role = 'manager'
and i.status in (
'pending', 'accepted'
)
and i.invited_by is null;
update public.invitations i
set invited_by_email = lower(u.email)
from auth.users u
where u.id = i.invited_by
and coalesce(
i.invited_by_email, ''
) = '';
update public.invitee_links l
set inviter_id = i.invited_by,
inviter_email = coalesce(
nullif(i.invited_by_email, ''),
l.inviter_email
),
updated_at = now()
from public.invitations i
where l.invitation_id = i.id
and l.inviter_id is null
and i.invited_by is not null;
perform public.sync_invitee_link_org(
auth.uid(),
coalesce(u.id, e.user_id),
i.email::text,
coalesce(i.invitee_name, ''),
i.role,
o.name,
i.status,
i.id,
i.org_id
)
from public.invitations i
join public.organizations o
on o.id = i.org_id
left join auth.users u
on lower(u.email) =
lower(i.email::text)
left join public.user_emails e
on lower(e.email::text) =
lower(i.email::text)
where i.status in (
'pending', 'accepted'
)
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
);
update public.invitee_links l
set invitee_id = x.user_id,
updated_at = now()
from (
select u.id as user_id,
lower(u.email) as email
from auth.users u
union
select e.user_id,
lower(e.email::text)
from public.user_emails e
) x
where l.inviter_id = auth.uid()
and l.invitee_id is null
and x.email = lower(l.email);
return query
select
l.id,
l.invitee_id,
coalesce(
(
select e.email::text
from public.user_emails e
where e.user_id = l.invitee_id
order by e.is_primary desc
limit 1
),
u.email,
l.email
),
coalesce(p.first_name, ''),
coalesce(p.last_name, ''),
coalesce(p.display_name, ''),
l.invitee_name,
coalesce(
(
select m.role
from public.memberships m
where m.user_id = l.invitee_id
and m.org_id = l.org_id
limit 1
),
l.role
),
case
when exists (
select 1
from public.memberships mm
where mm.user_id = l.invitee_id
and mm.org_id = l.org_id
)
then 'accepted'
when l.invitee_id is not null
and exists (
select 1
from public.invitations i
where i.org_id = l.org_id
and lower(i.email::text) =
lower(l.email)
and i.status = 'pending'
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
)
)
then 'waiting_acceptance'
when l.status = 'accepted'
then 'accepted'
else 'pending'
end,
coalesce(p.blocked, false),
coalesce(
nullif(
(
select string_agg(
distinct o.name, ', '
)
from public.memberships m
join public.organizations o
on o.id = m.org_id
where m.user_id = l.invitee_id
and (public.is_owner() or m.org_id = l.org_id)
),
''
),
l.org_name
),
l.org_name,
(
select m.id
from public.memberships m
where m.user_id = l.invitee_id
and m.org_id = l.org_id
limit 1
),
l.org_id,
(
select mb.branch_id
from public.memberships m
join public.membership_branches mb
on mb.membership_id = m.id
where m.user_id = l.invitee_id
and m.org_id = l.org_id
limit 1
),
coalesce(
(
select array_agg(
mb.branch_id order by b.name
)
from public.memberships m
join public.membership_branches mb
on mb.membership_id = m.id
join public.branches b
on b.id = mb.branch_id
where m.user_id = l.invitee_id
and m.org_id = l.org_id
),
(
select coalesce(
i.branch_ids,
case
when i.branch_id is not null
then array[i.branch_id]
end
)
from public.invitations i
where i.org_id = l.org_id
and lower(i.email::text) =
lower(l.email)
and i.status = 'pending'
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
)
order by i.expires_at desc
limit 1
)
),
(
select count(*)
from public.invitations i
where i.org_id = l.org_id
and lower(i.email::text) =
lower(l.email)
and i.status = 'pending'
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
)
),
coalesce(
(
select case
when jsonb_typeof(
m.perms -> 'can_invite'
) = 'boolean'
then (
m.perms ->> 'can_invite'
)::boolean
end
from public.memberships m
where m.user_id = l.invitee_id
and m.org_id = l.org_id
limit 1
),
(
select case
when jsonb_typeof(
i.perms -> 'can_invite'
) = 'boolean'
then (
i.perms ->> 'can_invite'
)::boolean
end
from public.invitations i
where i.org_id = l.org_id
and lower(i.email::text) =
lower(l.email)
and i.status = 'pending'
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
)
order by i.expires_at desc
limit 1
)
),
case when
public.can_edit_financial_invitee(
l.org_id, l.invitee_id, l.role)
then coalesce(
(
select m.pay_settings
from public.memberships m
where m.user_id = l.invitee_id
and m.org_id = l.org_id
limit 1
),
(
select i.pay_settings
from public.invitations i
where i.org_id = l.org_id
and lower(i.email::text) =
lower(l.email)
and i.status = 'pending'
and (
i.invited_by = auth.uid()
or lower(
coalesce(i.invited_by_email, '')
) = v_email
)
order by i.expires_at desc
limit 1
)
) end
from public.invitee_links l
left join public.profiles p
on p.id = l.invitee_id
left join auth.users u
on u.id = l.invitee_id
where l.inviter_id = auth.uid()
and l.invitee_id is distinct
from auth.uid()
and lower(l.email) <> v_email
and (
l.status in ('pending', 'accepted')
or l.invitee_id is not null
)
order by lower(
coalesce(
p.display_name,
l.invitee_name,
l.email
)
);
end;
$$;
grant execute on function
public.my_all_invitees()
to authenticated;
commit;

begin;
create or replace function
public.guard_user_pay_settings()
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
and (
public.my_role(target_org_id)
= 'manager'
or public.
has_financial_permission(
target_org_id, new.user_id)
) then
update public.memberships m
set pay_settings =
coalesce(
new.settings ->
'personalSettings',
'{}'::jsonb)
where m.user_id = new.user_id
and m.org_id = target_org_id
and m.active;
return new;
end if;
new.settings := jsonb_set(
coalesce(new.settings,
'{}'::jsonb),
'{personalSettings}',
coalesce(
new.settings ->
'personalSettings',
'{}'::jsonb) ||
jsonb_build_object(
'rate', pay -> 'rate',
'percent', pay -> 'percent',
'taxRate', pay -> 'taxRate',
'anchor', pay -> 'anchor'));
return new;
end;
$$;
drop trigger if exists
user_settings_guard_pay
on public.user_settings;
create trigger
user_settings_guard_pay
before insert or update
on public.user_settings
for each row
execute function
public.guard_user_pay_settings();
notify pgrst, 'reload schema';
commit;

-- ورژن 4.29: only one مدیر مجموعه per organization.
-- Promoting a member to manager demotes the previous manager
-- to معاون مدیر (assistant_manager) automatically, on every
-- path (edit invitee, edit member, accept invitation).
-- Also repairs organizations that currently have two managers:
-- the one recorded as organizations.manager_id stays manager,
-- the others become معاون مدیر.
begin;

create or replace function public.enforce_one_manager()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role = 'manager' then
    with demoted as (
      update public.memberships
         set role = 'assistant_manager', scope = 'all'
       where org_id = new.org_id
         and role = 'manager'
         and id <> new.id
      returning user_id)
    update public.invitee_links l
       set role = 'assistant_manager', updated_at = now()
      from demoted d
     where l.org_id = new.org_id and l.invitee_id = d.user_id;
    update public.organizations
       set manager_id = new.user_id
     where id = new.org_id;
  end if;
  return new;
end;
$$;

drop trigger if exists memberships_one_manager on public.memberships;
create trigger memberships_one_manager
after insert or update of role on public.memberships
for each row
when (new.role = 'manager')
execute function public.enforce_one_manager();

-- Repair existing duplicates: keep organizations.manager_id
-- (or the first manager membership) and demote the rest.
update public.memberships m
   set role = 'assistant_manager', scope = 'all'
 where m.role = 'manager'
   and exists (
     select 1
       from public.memberships x
       join public.organizations o on o.id = x.org_id
      where x.org_id = m.org_id
        and x.role = 'manager'
        and x.id <> m.id
        and (
          o.manager_id = x.user_id
          or (
            (o.manager_id is null
             or not exists (
               select 1 from public.memberships y
                where y.org_id = m.org_id
                  and y.role = 'manager'
                  and y.user_id = o.manager_id))
            and x.id::text < m.id::text
          )
        )
   );

update public.organizations o
   set manager_id = (
     select m.user_id from public.memberships m
      where m.org_id = o.id and m.role = 'manager'
      order by m.id::text
      limit 1)
 where exists (
   select 1 from public.memberships m
    where m.org_id = o.id and m.role = 'manager');

-- Keep invitee-link roles in step with repaired memberships.
update public.invitee_links l
   set role = 'assistant_manager', updated_at = now()
  from public.memberships m
 where m.org_id = l.org_id and m.user_id = l.invitee_id
   and m.role = 'assistant_manager' and l.role = 'manager'
   and exists (select 1 from public.memberships x
                where x.org_id = m.org_id and x.role = 'manager'
                  and x.user_id <> m.user_id);

commit;

-- ورژن 4.28: معاون مدیر هم‌سطح مدیر مجموعه است، با دو استثنا:
-- اطلاعات مدیر را ویرایش نمی‌کند و مالی مدیر را نمی‌بیند.
-- فقط حسابدار به اطلاعات مالی مدیر دسترسی دارد.
begin;

-- Deputy gets manager-level role permissions; accountant gets
-- financial-settings permission (for the manager's financials).
create or replace function public.role_perms_org(p_org uuid, p_role text)
returns jsonb
language plpgsql stable security definer set search_path = public
as $$
declare base jsonb; policy jsonb; invite_roles jsonb;
begin
  base := case
    when p_role in ('manager','assistant_manager') then
      jsonb_build_object('can_invite',true,'manage_access',true,
        'edit_financial_settings',true,'view_members',true,
        'manage_members',true,'view_reports',true,'view_records',true,
        'edit_records',true,'delete_records',true,'view_branches',true,
        'manage_branches',true,'export_payroll',true,'view_invitees',true,
        'view_financial_settings',true,'view_access',true)
    when p_role in ('sales_manager','store_manager','hr') then
      jsonb_build_object('can_invite',p_role='sales_manager',
        'view_members',true,'view_reports',true,'view_records',true,
        'edit_records',true)
    when p_role = 'supervisor' then
      jsonb_build_object('view_members',true,'view_reports',true,
        'view_records',true)
    when p_role = 'accountant' then
      jsonb_build_object('view_members',true,'view_reports',true,
        'export_payroll',true,'edit_financial_settings',true,
        'view_financial_settings',true)
    else coalesce((select coalesce(r.perms,'{}'::jsonb)
        || jsonb_build_object('can_invite',r.can_invite)
        from public.organization_roles r
        where r.org_id = p_org and r.role_key = p_role limit 1),
      '{}'::jsonb)
  end;
  if p_role not in ('manager','assistant_manager') then
    policy := public.role_permissions_policy(p_org);
    if jsonb_typeof(policy -> p_role) = 'object' then
      base := base || (policy -> p_role);
    end if;
    select coalesce((select s.settings -> 'inviteRoles'
      from public.user_settings s
      join public.memberships m
        on m.user_id = s.user_id and m.org_id = s.org_id
      where s.org_id = p_org and m.role = 'manager' and m.active
      limit 1),'{}'::jsonb) into invite_roles;
    if jsonb_typeof(invite_roles -> p_role) = 'boolean' then
      base := base || jsonb_build_object('can_invite',
        (invite_roles ->> p_role)::boolean);
    end if;
  end if;
  if coalesce((base ->> 'can_invite')::boolean,false) then
    base := base || '{"view_invitees":true}'::jsonb; end if;
  if coalesce((base ->> 'manage_members')::boolean,false) then
    base := base || '{"view_members":true}'::jsonb; end if;
  if coalesce((base ->> 'export_payroll')::boolean,false) then
    base := base || '{"view_reports":true}'::jsonb; end if;
  if coalesce((base ->> 'edit_records')::boolean,false)
     or coalesce((base ->> 'delete_records')::boolean,false) then
    base := base || '{"view_records":true}'::jsonb; end if;
  if coalesce((base ->> 'manage_branches')::boolean,false) then
    base := base || '{"view_branches":true}'::jsonb; end if;
  if coalesce((base ->> 'edit_financial_settings')::boolean,false) then
    base := base || '{"view_financial_settings":true}'::jsonb; end if;
  if coalesce((base ->> 'manage_access')::boolean,false) then
    base := base || '{"view_access":true}'::jsonb; end if;
  return base;
end;
$$;
revoke all on function public.role_perms_org(uuid,text) from public;
grant execute on function public.role_perms_org(uuid,text) to authenticated;

-- Financial access: manager all; deputy all except manager;
-- accountant includes manager; others keep rank/inviter rule.
create or replace function public.can_edit_financial_member(p_membership uuid)
returns boolean
language plpgsql stable security definer set search_path = public
as $$
declare me uuid := auth.uid(); target public.memberships; caller public.memberships;
begin
  if me is null or public.is_owner() then return false; end if;
  select * into target from public.memberships
   where id = p_membership and active;
  if not found then return false; end if;
  select * into caller from public.memberships
   where org_id = target.org_id and user_id = me and active;
  if not found then return false; end if;
  if caller.role = 'manager' then return true; end if;
  if caller.role = 'assistant_manager' then
    return target.role <> 'manager';
  end if;
  if caller.role = 'accountant' then return true; end if;
  if target.user_id = me then
    return public.has_financial_permission(target.org_id, me);
  end if;
  if public.role_rank_org(target.org_id, target.role)
     < public.role_rank_org(target.org_id, caller.role) then
    return false;
  end if;
  if exists (select 1 from public.invitee_links l
    where l.org_id = target.org_id and l.inviter_id = me
      and l.invitee_id = target.user_id) then return true; end if;
  if public.is_ancestor_of(target.org_id, me, target.user_id) then
    return true; end if;
  return public.has_financial_permission(target.org_id, me)
    and public.role_rank_org(target.org_id, target.role)
      > public.role_rank_org(target.org_id, caller.role);
end;
$$;
revoke all on function public.can_edit_financial_member(uuid) from public;
grant execute on function public.can_edit_financial_member(uuid) to authenticated;

-- Deputy cannot edit the manager's membership/profile/email.
create or replace function public.guard_deputy_manager_edit()
returns trigger language plpgsql security definer set search_path = public
as $$
declare caller_role text; target_user uuid; target_org uuid;
begin
  if auth.uid() is null or public.is_owner() then return new; end if;
  if tg_table_name = 'memberships' then
    if old.role <> 'manager' or old.user_id = auth.uid() then
      return new; end if;
    target_user := old.user_id; target_org := old.org_id;
  elsif tg_table_name = 'profiles' then
    target_user := old.id;
    if target_user = auth.uid() then return new; end if;
    select org_id into target_org from public.memberships
     where user_id = target_user and role = 'manager' and active limit 1;
    if target_org is null then return new; end if;
  else
    target_user := old.user_id;
    if target_user = auth.uid() then return new; end if;
    select org_id into target_org from public.memberships
     where user_id = target_user and role = 'manager' and active limit 1;
    if target_org is null then return new; end if;
  end if;
  select role into caller_role from public.memberships
   where org_id = target_org and user_id = auth.uid() and active;
  if caller_role = 'assistant_manager' then
    raise exception 'Deputy cannot edit manager information';
  end if;
  return new;
end;
$$;
drop trigger if exists memberships_deputy_guard on public.memberships;
create trigger memberships_deputy_guard
before update on public.memberships
for each row execute function public.guard_deputy_manager_edit();
drop trigger if exists profiles_deputy_guard on public.profiles;
create trigger profiles_deputy_guard
before update on public.profiles
for each row execute function public.guard_deputy_manager_edit();
drop trigger if exists user_emails_deputy_guard on public.user_emails;
create trigger user_emails_deputy_guard
before update on public.user_emails
for each row execute function public.guard_deputy_manager_edit();

notify pgrst, 'reload schema';
commit;

-- geofence
begin;
alter table public.memberships
add column if not exists
geofence_required boolean not null
default true;
alter table public.memberships
alter column geofence_required
set default true;
update public.memberships
set geofence_required=true
where geofence_required is null;
create or replace function
public.can_set_geofence_policy(
p_membership uuid)
returns boolean
language plpgsql
stable
security definer
set search_path=public
as $$
declare
target public.memberships;
caller public.memberships;
perms jsonb;
begin
select * into target
from public.memberships
where id=p_membership
and active;
if not found then
return false;
end if;
if exists(
select 1 from public.profiles p
where p.id=target.user_id
and coalesce(p.platform_owner,false))
then
return false;
end if;
select * into caller
from public.memberships
where org_id=target.org_id
and user_id=auth.uid()
and active;
if not found then
return false;
end if;
if caller.role='manager' then
return true;
end if;
if target.role='manager' then
return false;
end if;
perms:=public.member_perms_org(caller.id);
if coalesce(
(perms->>'manage_access')::boolean,
false)
then
return true;
end if;
if coalesce(
(perms->>'manage_members')::boolean,
false)
and (
target.user_id=auth.uid()
or public.is_ancestor_of(
target.org_id,target.user_id))
then
return true;
end if;
return false;
end;
$$;
revoke all on function
public.can_set_geofence_policy(uuid)
from public;
grant execute on function
public.can_set_geofence_policy(uuid)
to authenticated;
create or replace function
public.member_geofence_policies(
p_org uuid)
returns table(
membership_id uuid,
geofence_required boolean,
can_set boolean)
language sql
stable
security definer
set search_path=public
as $$
select m.id,
coalesce(m.geofence_required,true),
public.can_set_geofence_policy(m.id)
from public.memberships m
where m.org_id=p_org
and m.active
and not exists(
select 1 from public.profiles p
where p.id=m.user_id
and coalesce(p.platform_owner,false))
and (
m.user_id=auth.uid()
or public.my_role(p_org)='manager'
or public.can_set_geofence_policy(m.id));
$$;
revoke all on function
public.member_geofence_policies(uuid)
from public;
grant execute on function
public.member_geofence_policies(uuid)
to authenticated;
create or replace function
public.set_member_geofence_policy(
p_membership uuid,
p_geofence_required boolean)
returns table(
membership_id uuid,
geofence_required boolean,
can_set boolean)
language plpgsql
security definer
set search_path=public
as $$
begin
if p_geofence_required is null then
raise exception 'bad_geofence_policy';
end if;
if not public.can_set_geofence_policy(
p_membership)
then
raise exception 'not_allowed';
end if;
update public.memberships
set geofence_required=
p_geofence_required
where id=p_membership;
return query
select m.id,
coalesce(m.geofence_required,true),
public.can_set_geofence_policy(m.id)
from public.memberships m
where m.id=p_membership;
end;
$$;
revoke all on function
public.set_member_geofence_policy(
uuid,boolean)
from public;
grant execute on function
public.set_member_geofence_policy(
uuid,boolean)
to authenticated;
create or replace function
public.guard_geofence_policy()
returns trigger
language plpgsql
security definer
set search_path=public
as $$
begin
if auth.uid() is null then
return new;
end if;
if old.geofence_required is distinct from
new.geofence_required
and not public.can_set_geofence_policy(
old.id)
then
raise exception 'not_allowed';
end if;
return new;
end;
$$;
drop trigger if exists
memberships_guard_geofence_policy
on public.memberships;
create trigger
memberships_guard_geofence_policy
before update of geofence_required
on public.memberships
for each row
execute function
public.guard_geofence_policy();
create or replace function
public.guard_branch_location()
returns trigger
language plpgsql
set search_path=public
as $$
begin
if new.lat is null
or new.lng is null
or coalesce(new.radius_m,0)<=0
or new.lat<-90 or new.lat>90
or new.lng<-180 or new.lng>180 then
raise exception
'branch_location_required';
end if;
return new;
end;
$$;
drop trigger if exists
branches_guard_location
on public.branches;
create trigger
branches_guard_location
before insert or update of
lat,lng,radius_m
on public.branches
for each row
execute function
public.guard_branch_location();
create or replace function
public.clock_punch(
p_org uuid,
p_branch uuid,
p_action text,
p_client_id text,
p_punched_at timestamptz,
p_lat double precision default null,
p_lng double precision default null,
p_photo_path text default null)
returns public.records
language plpgsql
security definer
set search_path=public
as $$
declare
m public.memberships;
o public.organizations;
b public.branches;
r public.records;
begin
if auth.uid() is null then
raise exception 'not_signed_in';
end if;
if p_action not in ('in','out') then
raise exception 'bad_clock_action';
end if;
if coalesce(btrim(p_client_id),'')='' then
raise exception 'missing_client_id';
end if;
if p_punched_at is null
or p_punched_at>now()+interval '5 min'
or p_punched_at<now()-interval '31 days'
then
raise exception 'bad_punch_time';
end if;
select * into o
from public.organizations
where id=p_org;
if not found or o.blocked then
raise exception 'organization_blocked';
end if;
select * into m
from public.memberships
where org_id=p_org
and user_id=auth.uid()
and active;
if not found then
raise exception 'not_a_member';
end if;
perform set_config(
'app.clock_punch','1',true);
if p_action='in' then
select * into r
from public.records
where clock_in_client_id=p_client_id;
if found then return r; end if;
else
select * into r
from public.records
where clock_out_client_id=p_client_id;
if found then return r; end if;
end if;
if p_branch is not null then
select * into b
from public.branches
where id=p_branch and org_id=p_org;
if not found then
raise exception 'bad_branch';
end if;
if m.scope='branch' and not exists(
select 1
from public.membership_branches mb
where mb.membership_id=m.id
and mb.branch_id=p_branch) then
raise exception 'branch_not_allowed';
end if;
elsif exists(
select 1 from public.branches
where org_id=p_org)
and (m.scope<>'branch' or exists(
select 1
from public.membership_branches mb
where mb.membership_id=m.id)) then
raise exception 'branch_required';
end if;
if coalesce(m.geofence_required,true) then
if p_branch is null
or b.id is null
or b.lat is null
or b.lng is null
or coalesce(b.radius_m,0)<=0 then
raise exception 'branch_location_required';
end if;
if p_lat is null or p_lng is null then
raise exception 'outside_geofence';
end if;
if 6371000*2*asin(least(1,sqrt(
power(sin(radians(b.lat-p_lat)/2),2)
+cos(radians(p_lat))*cos(radians(b.lat))
*power(sin(radians(b.lng-p_lng)/2),2)
)))>b.radius_m then
raise exception 'outside_geofence';
end if;
end if;
if p_action='in' then
select * into r
from public.records
where org_id=p_org
and user_id=auth.uid()
and type='shift'
and clock_in is not null
and clock_out is null
order by clock_in desc
limit 1;
if found then return r; end if;
insert into public.records(
client_id,org_id,user_id,branch_id,
type,record_date,clock_in,
clock_in_client_id,photo_path,
clock_in_photo_path,lat,lng,
clock_in_lat,clock_in_lng,punched_at)
values(
p_client_id,p_org,auth.uid(),p_branch,
'shift',
(p_punched_at at time zone
coalesce(o.timezone,'America/Toronto'))::date,
p_punched_at,p_client_id,p_photo_path,
p_photo_path,p_lat,p_lng,
p_lat,p_lng,p_punched_at)
returning * into r;
return r;
end if;
select * into r
from public.records
where org_id=p_org
and user_id=auth.uid()
and type='shift'
and clock_in is not null
and clock_out is null
order by clock_in desc
limit 1
for update;
if not found then
raise exception 'no_open_shift';
end if;
if p_punched_at<r.clock_in then
raise exception 'bad_punch_time';
end if;
update public.records
set clock_out=p_punched_at,
clock_out_client_id=p_client_id,
clock_out_photo_path=p_photo_path,
clock_out_lat=p_lat,
clock_out_lng=p_lng,
photo_path=coalesce(p_photo_path,photo_path),
lat=coalesce(p_lat,lat),
lng=coalesce(p_lng,lng),
punched_at=p_punched_at,
hours=round((extract(epoch from
(p_punched_at-r.clock_in))/3600)::numeric,4)
where id=r.id
returning * into r;
return r;
end;
$$;
revoke all on function
public.clock_punch(
uuid,uuid,text,text,timestamptz,
double precision,double precision,text)
from public;
grant execute on function
public.clock_punch(
uuid,uuid,text,text,timestamptz,
double precision,double precision,text)
to authenticated;
notify pgrst, 'reload schema';
commit;

begin;
create or replace function public.delete_user_account(p_user uuid)
returns void language plpgsql security definer set search_path=public as $$
begin
  perform set_config('storage.allow_delete_query','true',true);
  delete from storage.objects where owner=p_user or (bucket_id='clock-photos' and name like p_user::text||'/%');
  update public.invitations set status='draft' where invited_by=p_user and status='pending';
  delete from auth.users where id=p_user;
  delete from public.profiles where id=p_user;
end $$;
revoke all on function public.delete_user_account(uuid) from public;
create or replace function public.delete_my_invitee_link(p_link uuid)
returns void language plpgsql security definer set search_path=public as $$
declare l public.invitee_links%rowtype;
begin
  select * into l from public.invitee_links where id=p_link and inviter_id=auth.uid();
  if not found then raise exception 'Not found'; end if;
  if l.invitee_id=auth.uid() then raise exception 'Not allowed'; end if;
  if exists(select 1 from public.profiles p where p.id=l.invitee_id and p.platform_owner) then raise exception 'Not allowed'; end if;
  if l.invitee_id is null then
    delete from public.invitations where invited_by=auth.uid() and org_id=l.org_id and lower(email::text)=lower(l.email) and status='pending';
    delete from public.invitee_links where id=l.id; return;
  end if;
  delete from public.invitee_links where inviter_id=auth.uid() and invitee_id=l.invitee_id;
  perform public.delete_user_account(l.invitee_id);
end $$;
grant execute on function public.delete_my_invitee_link(uuid) to authenticated;
create or replace function public.delete_descendant_user(p_membership uuid)
returns void language plpgsql security definer set search_path=public as $$
declare m public.memberships%rowtype; v_email text;
begin
  if not public.can_manage_descendant(p_membership) then raise exception 'Not allowed'; end if;
  select * into m from public.memberships where id=p_membership;
  select lower(email) into v_email from auth.users where id=m.user_id;
  delete from public.invitations where org_id=m.org_id and lower(email::text)=v_email;
  delete from public.invitee_links where org_id=m.org_id and (invitee_id=m.user_id or lower(email)=v_email);
  perform public.delete_user_account(m.user_id);
end $$;
grant execute on function public.delete_descendant_user(uuid) to authenticated;
commit;

-- Version 4.60: deleting a member removes only that person's
-- membership in the current organization. Their account, records,
-- and memberships in other organizations stay. Whole-account
-- member deletion is removed everywhere. Run once in Supabase
-- SQL Editor; idempotent.
-- Live schema only: public.memberships(id uuid, org_id uuid,
-- user_id uuid). Do not create parallel organization_memberships
-- or organization_invites tables, and do not use bigint org ids.

begin;

do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'memberships'
      and column_name in ('id', 'org_id', 'user_id')
      and data_type <> 'uuid'
  ) or (
    select count(*)
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'memberships'
      and column_name in ('id', 'org_id', 'user_id')
      and data_type = 'uuid'
  ) <> 3 then
    raise exception 'Live memberships uuid schema not found';
  end if;
end;
$$;

create or replace function public.cleanup_removed_org_member(
  p_org uuid, p_user uuid, p_email text)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  delete from public.invitations
  where org_id = p_org
    and status = 'pending'
    and p_email is not null and p_email <> ''
    and lower(email::text) = lower(p_email);

  delete from public.invitee_links
  where org_id = p_org
    and ((p_user is not null and invitee_id = p_user)
      or (p_email is not null and p_email <> ''
          and lower(email) = lower(p_email)));
end;
$$;
revoke all on function
  public.cleanup_removed_org_member(uuid, uuid, text) from public;

create or replace function public.remove_descendant_org(
  p_membership uuid, p_target_membership uuid)
returns void
language plpgsql security definer set search_path = public
as $$
declare anchor public.memberships%rowtype;
        t public.memberships%rowtype;
        v_email text;
begin
  if not public.can_manage_descendant(p_membership) then
    raise exception 'Not allowed';
  end if;
  select * into anchor from public.memberships where id = p_membership;
  select * into t from public.memberships
  where id = p_target_membership;
  if not found or t.user_id <> anchor.user_id then
    raise exception 'Not found';
  end if;
  if not public.is_owner() and t.org_id <> anchor.org_id then
    raise exception 'Not allowed';
  end if;
  select lower(email) into v_email from auth.users where id = t.user_id;
  if t.role = 'manager' then
    update public.organizations set manager_id = null
    where id = t.org_id and manager_id = t.user_id;
  end if;
  delete from public.memberships where id = t.id;
  perform public.cleanup_removed_org_member(t.org_id, t.user_id, v_email);
end;
$$;
revoke all on function public.remove_descendant_org(uuid, uuid)
  from public;
grant execute on function public.remove_descendant_org(uuid, uuid)
  to authenticated;

create or replace function public.remove_invitee_link_org(
  p_link uuid, p_target_membership uuid)
returns void
language plpgsql security definer set search_path = public
as $$
declare l public.invitee_links%rowtype;
        t public.memberships%rowtype;
        v_email text;
begin
  l := public.my_invitee_link(p_link);
  select * into t from public.memberships
  where id = p_target_membership;
  if not found or t.user_id <> l.invitee_id then
    raise exception 'Not found';
  end if;
  if not public.is_owner() and t.org_id <> l.org_id then
    raise exception 'Not allowed';
  end if;
  select lower(email) into v_email from auth.users where id = t.user_id;
  if t.role = 'manager' then
    update public.organizations set manager_id = null
    where id = t.org_id and manager_id = l.invitee_id;
  end if;
  delete from public.memberships where id = t.id;
  perform public.cleanup_removed_org_member(
    t.org_id, t.user_id, coalesce(v_email, l.email));
end;
$$;
revoke all on function public.remove_invitee_link_org(uuid, uuid)
  from public;
grant execute on function public.remove_invitee_link_org(uuid, uuid)
  to authenticated;

create or replace function public.remove_invitee_link_current_org(
  p_link uuid, p_org uuid)
returns void
language plpgsql security definer set search_path = public
as $$
declare l public.invitee_links%rowtype;
        t public.memberships%rowtype;
        v_email text;
begin
  select * into l from public.invitee_links
  where id = p_link and inviter_id = auth.uid();
  if not found or l.org_id is distinct from p_org then
    raise exception 'Not found';
  end if;
  if l.invitee_id = auth.uid() then
    raise exception 'Not allowed';
  end if;
  if exists (select 1 from public.profiles p
             where p.id = l.invitee_id and p.platform_owner) then
    raise exception 'Not allowed';
  end if;

  select * into t from public.memberships
  where org_id = p_org and user_id = l.invitee_id;

  if found then
    if t.role = 'manager' and not public.is_owner() then
      raise exception 'Not allowed';
    end if;
    if not public.is_owner()
       and coalesce(public.my_role(p_org), '') not in
           ('manager', 'assistant_manager')
       and not public.is_ancestor_of(p_org, l.invitee_id) then
      raise exception 'Not allowed';
    end if;
    select lower(email) into v_email
    from auth.users where id = t.user_id;
    if t.role = 'manager' then
      update public.organizations set manager_id = null
      where id = p_org and manager_id = t.user_id;
    end if;
    delete from public.memberships where id = t.id;
  end if;

  perform public.cleanup_removed_org_member(
    p_org, l.invitee_id, coalesce(v_email, l.email));
end;
$$;
revoke all on function
  public.remove_invitee_link_current_org(uuid, uuid) from public;
grant execute on function
  public.remove_invitee_link_current_org(uuid, uuid) to authenticated;

drop function if exists public.delete_descendant_user(uuid);
drop function if exists public.delete_my_invitee_link(uuid);

notify pgrst, 'reload schema';
commit;

-- Version 4.58: an organization manager cannot edit a registered
-- member's name or email. Role and branch remain editable; the
-- program manager's existing edit path is unchanged. Pending
-- unregistered invitees can still be corrected before acceptance.
-- Run once in Supabase SQL Editor; idempotent.

begin;

create or replace function
public.update_descendant_member(
p_membership uuid,
p_first_name text,
p_last_name text,
p_email text,
p_role text,
p_branch uuid,
p_branch_set boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
m public.memberships%rowtype;
v_role text;
v_perms jsonb;
begin
if not public.can_manage_descendant(
p_membership
) then
raise exception 'Not allowed';
end if;
select * into m
from public.memberships
where id = p_membership;
v_role := coalesce(p_role, m.role);
if not public.valid_org_role(
m.org_id,
v_role
) then
raise exception 'Bad role';
end if;
if v_role = 'manager'
and not public.is_owner() then
raise exception 'Not allowed';
end if;
v_perms := public.role_perms_org(
m.org_id,
v_role
);
if public.is_owner() then
insert into public.profiles (
id,
first_name,
last_name,
display_name
)
values (
m.user_id,
coalesce(p_first_name, ''),
coalesce(p_last_name, ''),
trim(
coalesce(p_first_name, '')
|| ' '
|| coalesce(p_last_name, '')
)
)
on conflict (id) do update
set first_name = excluded.first_name,
last_name = excluded.last_name,
display_name = excluded.display_name;
if coalesce(btrim(p_email), '') <> '' then
update public.user_emails
set is_primary = false
where user_id = m.user_id
and email <>
lower(btrim(p_email))::citext;
insert into public.user_emails (
user_id,
email,
is_primary
)
values (
m.user_id,
lower(btrim(p_email))::citext,
true
)
on conflict (email) do update
set is_primary = true;
end if;
end if;
update public.memberships
set role = v_role,
scope = case
when v_role in (
'manager',
'sales_manager',
'accountant'
)
or coalesce(
(v_perms ->> 'view_members')::boolean,
false
)
or coalesce(
(v_perms ->> 'view_reports')::boolean,
false
)
or coalesce(
(v_perms ->> 'export_payroll')::boolean,
false
)
then 'all'
when p_branch is not null then 'branch'
else scope
end
where id = p_membership;
if p_branch_set then
delete from public.membership_branches
where membership_id = p_membership;
if p_branch is not null then
insert into
public.membership_branches (
membership_id,
branch_id
)
values (
p_membership,
p_branch
)
on conflict do nothing;
end if;
end if;
end;
$$;
revoke all on function
public.update_descendant_member(
uuid, text, text, text,
text, uuid, boolean
)
from public;
grant execute on function
public.update_descendant_member(
uuid, text, text, text,
text, uuid, boolean
)
to authenticated;

create or replace function
public.update_my_invitee_link(
p_link uuid,
p_first_name text,
p_last_name text,
p_email text,
p_role text,
p_branch uuid,
p_branch_set boolean)
returns void
as $$
declare
l public.invitee_links%rowtype;
v_email text :=
lower(btrim(coalesce(
p_email, '')));
m public.memberships%rowtype;
begin
l := public.my_invitee_link(
p_link);
if l.org_id is not null
and not public.valid_org_role(
l.org_id,
p_role
) then
raise exception 'Bad role';
end if;
if l.org_id is null
and p_role like 'custom:%' then
raise exception 'Bad role';
end if;
if p_role = 'manager'
and not public.is_owner()
then
raise exception 'Not allowed';
end if;
if v_email !~
'^[^@\s]+@[^@\s]+\.[^@\s]+$'
then
raise exception 'Bad email';
end if;
if (public.is_owner() or l.invitee_id is null) and exists (
select 1
from public.invitee_links x
where x.inviter_id =
auth.uid()
and x.id <> l.id
and lower(x.email) =
v_email) then
raise exception 'Duplicate';
end if;
update public.invitee_links
set email = case when public.is_owner() or l.invitee_id is null then v_email else email end,
invitee_name = case when public.is_owner() or l.invitee_id is null then btrim(
coalesce(p_first_name, '')
|| ' ' ||
coalesce(p_last_name, '')) else invitee_name end,
role = p_role,
updated_at = now()
where id = l.id;
update public.invitations
set email = case when public.is_owner() or l.invitee_id is null then v_email::citext else email end,
role = p_role
where invited_by = auth.uid()
and (l.org_id is null or org_id = l.org_id)
and lower(email::text) =
lower(l.email)
and status = 'pending';
if l.invitee_id is null then
return;
end if;
if public.is_owner() and exists (
select 1
from public.user_emails e
where e.email =
v_email::citext
and e.user_id <>
l.invitee_id) then
raise exception 'Duplicate';
end if;
if public.is_owner() then
insert into public.profiles (
id, first_name,
last_name, display_name)
values (
l.invitee_id,
coalesce(p_first_name, ''),
coalesce(p_last_name, ''),
btrim(coalesce(
p_first_name, '')
|| ' ' || coalesce(
p_last_name, '')))
on conflict (id) do update
set first_name =
excluded.first_name,
last_name =
excluded.last_name,
display_name =
excluded.display_name;
update public.user_emails
set is_primary = false
where user_id =
l.invitee_id
and email <>
v_email::citext;
insert into
public.user_emails (
user_id, email,
is_primary)
values (
l.invitee_id,
v_email::citext, true)
on conflict (email)
do update set
is_primary = true;
end if;
select * into m
from public.memberships
where user_id =
l.invitee_id
and (public.is_owner() or org_id = l.org_id)
order by case
when invited_by =
auth.uid() then 0
else 1 end, role
limit 1;
if found then
if p_branch is not null
and not exists (
select 1
from public.branches b
where b.id = p_branch
and b.org_id = m.org_id)
then
raise exception 'Bad branch';
end if;
update public.memberships
set role = p_role,
scope = case
when p_role in (
'manager',
'sales_manager',
'accountant')
or coalesce(
(
public.role_perms_org(
m.org_id,
p_role
) ->> 'view_members'
)::boolean,
false
)
or coalesce(
(
public.role_perms_org(
m.org_id,
p_role
) ->> 'view_reports'
)::boolean,
false
)
or coalesce(
(
public.role_perms_org(
m.org_id,
p_role
) ->> 'export_payroll'
)::boolean,
false
)
then 'all'
when p_branch_set
and p_branch is not null
then 'branch'
when p_branch_set
then 'self'
else scope end
where id = m.id;
if p_branch_set then
delete from
public.membership_branches
where membership_id = m.id;
end if;
if p_branch_set
and p_branch is not null then
insert into
public.membership_branches
(membership_id, branch_id)
values (m.id, p_branch)
on conflict do nothing;
end if;
if p_role = 'manager' then
update
public.organizations
set manager_id =
l.invitee_id
where id = m.org_id;
elsif m.role = 'manager'
then
update
public.organizations
set manager_id = null
where id = m.org_id
and manager_id =
l.invitee_id;
end if;
end if;
end;
$$
language plpgsql
security definer
set search_path = public;
grant execute on function
public.update_my_invitee_link(
uuid, text, text,
text, text, uuid,
boolean)
to authenticated;

notify pgrst, 'reload schema';
commit;

-- Version 4.64: only platform manager deletes an organization.
-- Same as platform-manager-delete-organization.sql.
begin;
alter table public.organizations
add column if not exists
blocked boolean not null
default false;
create or replace function
public.delete_organization(p_org uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
if not public.is_owner() then
raise exception 'Not allowed';
end if;
if not exists (
select 1
from public.organizations
where id = p_org
) then
raise exception 'Organization not found';
end if;
if to_regclass(
'public.membership_branches'
) is not null then
delete from public.membership_branches mb
using public.memberships m
where mb.membership_id = m.id
and m.org_id = p_org;
delete from public.membership_branches mb
using public.branches b
where mb.branch_id = b.id
and b.org_id = p_org;
end if;
if to_regclass(
'public.pay_items'
) is not null then
execute
'delete from public.pay_items where org_id = $1'
using p_org;
end if;
if to_regclass(
'public.organization_roles'
) is not null then
execute
'delete from public.organization_roles where org_id = $1'
using p_org;
end if;
delete from public.records
where org_id = p_org;
delete from public.rates
where org_id = p_org;
delete from public.invitations
where org_id = p_org;
delete from public.memberships
where org_id = p_org;
delete from public.branches
where org_id = p_org;
delete from public.closed_months
where org_id = p_org;
if to_regclass(
'public.user_settings'
) is not null then
delete from public.user_settings
where org_id = p_org;
end if;
if to_regclass(
'public.invitee_links'
) is not null then
delete from public.invitee_links
where org_id = p_org;
end if;
if to_regclass(
'public.audit_log'
) is not null then
delete from public.audit_log
where org_id = p_org;
end if;
if to_regclass(
'public.transfers'
) is not null then
delete from public.transfers
where dest_org_id = p_org;
end if;
delete from public.organizations
where id = p_org;
end;
$$;
revoke all on function
public.delete_organization(uuid)
from public;
grant execute on function
public.delete_organization(uuid)
to authenticated;
notify pgrst, 'reload schema';
commit;

-- Version 4.62 live-schema fixes appended: memberships/records/profiles(display_name).
-- Version 4.60: deleting a member removes only that person's
-- membership in the current organization. Their account, records,
-- and memberships in other organizations stay. Whole-account
-- member deletion is removed everywhere. Run once in Supabase
-- SQL Editor; idempotent.
-- Live schema only: public.memberships(id uuid, org_id uuid,
-- user_id uuid). Do not create parallel organization_memberships
-- or organization_invites tables, and do not use bigint org ids.

begin;

-- Live-schema guard (4.62): work against the real tables
-- public.memberships / public.records / public.profiles
-- (display_name). Optional columns are added only if missing;
-- no parallel organization_memberships/organization_invites
-- tables and no bigint organization ids are ever created.
do $$
declare r record;
begin
  for r in select * from (values
    ('profiles','display_name','text not null default '''''),
    ('profiles','first_name','text not null default '''''),
    ('profiles','last_name','text not null default '''''),
    ('profiles','platform_owner','boolean not null default false'),
    ('memberships','role','text not null default ''employee'''),
    ('memberships','scope','text not null default ''self'''),
    ('memberships','active','boolean not null default true'),
    ('memberships','invited_by','uuid'),
    ('organizations','manager_id','uuid'),
    ('organizations','blocked','boolean not null default false'),
    ('records','org_id','uuid'),
    ('rates','org_id','uuid'),
    ('closed_months','org_id','uuid'),
    ('pay_items','org_id','uuid'),
    ('organization_roles','org_id','uuid'),
    ('user_settings','org_id','uuid'),
    ('audit_log','org_id','uuid'),
    ('transfers','dest_org_id','uuid'),
    ('invitations','status','text not null default ''pending'''),
    ('invitee_links','org_id','uuid'),
    ('invitee_links','invitee_id','uuid'),
    ('invitee_links','inviter_id','uuid'),
    ('invitee_links','email','text'),
    ('invitee_links','invitee_name','text'),
    ('invitee_links','role','text'),
    ('invitee_links','updated_at','timestamptz not null default now()')
  ) as v(tbl,col,defn) loop
    if to_regclass('public.'||r.tbl) is not null then
      execute format('alter table public.%I add column if not exists %I %s',
                     r.tbl, r.col, r.defn);
    end if;
  end loop;
end;
$$;

do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'memberships'
      and column_name in ('id', 'org_id', 'user_id')
      and data_type <> 'uuid'
  ) or (
    select count(*)
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'memberships'
      and column_name in ('id', 'org_id', 'user_id')
      and data_type = 'uuid'
  ) <> 3 then
    raise exception 'Live memberships uuid schema not found';
  end if;
end;
$$;

create or replace function public.cleanup_removed_org_member(
  p_org uuid, p_user uuid, p_email text)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  delete from public.invitations
  where org_id = p_org
    and status = 'pending'
    and p_email is not null and p_email <> ''
    and lower(email::text) = lower(p_email);

  delete from public.invitee_links
  where org_id = p_org
    and ((p_user is not null and invitee_id = p_user)
      or (p_email is not null and p_email <> ''
          and lower(email) = lower(p_email)));
end;
$$;
revoke all on function
  public.cleanup_removed_org_member(uuid, uuid, text) from public;

create or replace function public.remove_descendant_org(
  p_membership uuid, p_target_membership uuid)
returns void
language plpgsql security definer set search_path = public
as $$
declare anchor public.memberships%rowtype;
        t public.memberships%rowtype;
        v_email text;
begin
  if not public.can_manage_descendant(p_membership) then
    raise exception 'Not allowed';
  end if;
  select * into anchor from public.memberships where id = p_membership;
  select * into t from public.memberships
  where id = p_target_membership;
  if not found or t.user_id <> anchor.user_id then
    raise exception 'Not found';
  end if;
  if not public.is_owner() and t.org_id <> anchor.org_id then
    raise exception 'Not allowed';
  end if;
  select lower(email) into v_email from auth.users where id = t.user_id;
  if t.role = 'manager' then
    update public.organizations set manager_id = null
    where id = t.org_id and manager_id = t.user_id;
  end if;
  delete from public.memberships where id = t.id;
  perform public.cleanup_removed_org_member(t.org_id, t.user_id, v_email);
end;
$$;
revoke all on function public.remove_descendant_org(uuid, uuid)
  from public;
grant execute on function public.remove_descendant_org(uuid, uuid)
  to authenticated;

create or replace function public.remove_invitee_link_org(
  p_link uuid, p_target_membership uuid)
returns void
language plpgsql security definer set search_path = public
as $$
declare l public.invitee_links%rowtype;
        t public.memberships%rowtype;
        v_email text;
begin
  l := public.my_invitee_link(p_link);
  select * into t from public.memberships
  where id = p_target_membership;
  if not found or t.user_id <> l.invitee_id then
    raise exception 'Not found';
  end if;
  if not public.is_owner() and t.org_id <> l.org_id then
    raise exception 'Not allowed';
  end if;
  select lower(email) into v_email from auth.users where id = t.user_id;
  if t.role = 'manager' then
    update public.organizations set manager_id = null
    where id = t.org_id and manager_id = l.invitee_id;
  end if;
  delete from public.memberships where id = t.id;
  perform public.cleanup_removed_org_member(
    t.org_id, t.user_id, coalesce(v_email, l.email));
end;
$$;
revoke all on function public.remove_invitee_link_org(uuid, uuid)
  from public;
grant execute on function public.remove_invitee_link_org(uuid, uuid)
  to authenticated;

create or replace function public.remove_invitee_link_current_org(
  p_link uuid, p_org uuid)
returns void
language plpgsql security definer set search_path = public
as $$
declare l public.invitee_links%rowtype;
        t public.memberships%rowtype;
        v_email text;
begin
  select * into l from public.invitee_links
  where id = p_link and inviter_id = auth.uid();
  if not found or l.org_id is distinct from p_org then
    raise exception 'Not found';
  end if;
  if l.invitee_id = auth.uid() then
    raise exception 'Not allowed';
  end if;
  if exists (select 1 from public.profiles p
             where p.id = l.invitee_id and p.platform_owner) then
    raise exception 'Not allowed';
  end if;

  select * into t from public.memberships
  where org_id = p_org and user_id = l.invitee_id;

  if found then
    if t.role = 'manager' and not public.is_owner() then
      raise exception 'Not allowed';
    end if;
    if not public.is_owner()
       and coalesce(public.my_role(p_org), '') not in
           ('manager', 'assistant_manager')
       and not public.is_ancestor_of(p_org, l.invitee_id) then
      raise exception 'Not allowed';
    end if;
    select lower(email) into v_email
    from auth.users where id = t.user_id;
    if t.role = 'manager' then
      update public.organizations set manager_id = null
      where id = p_org and manager_id = t.user_id;
    end if;
    delete from public.memberships where id = t.id;
  end if;

  perform public.cleanup_removed_org_member(
    p_org, l.invitee_id, coalesce(v_email, l.email));
end;
$$;
revoke all on function
  public.remove_invitee_link_current_org(uuid, uuid) from public;
grant execute on function
  public.remove_invitee_link_current_org(uuid, uuid) to authenticated;

drop function if exists public.delete_descendant_user(uuid);
drop function if exists public.delete_my_invitee_link(uuid);

notify pgrst, 'reload schema';
commit;

-- Version 4.58: an organization manager cannot edit a registered
-- member's name or email. Role and branch remain editable; the
-- program manager's existing edit path is unchanged. Pending
-- unregistered invitees can still be corrected before acceptance.
-- Run once in Supabase SQL Editor; idempotent.

begin;

-- Live-schema guard (4.62): work against the real tables
-- public.memberships / public.records / public.profiles
-- (display_name). Optional columns are added only if missing;
-- no parallel organization_memberships/organization_invites
-- tables and no bigint organization ids are ever created.
do $$
declare r record;
begin
  for r in select * from (values
    ('profiles','display_name','text not null default '''''),
    ('profiles','first_name','text not null default '''''),
    ('profiles','last_name','text not null default '''''),
    ('profiles','platform_owner','boolean not null default false'),
    ('memberships','role','text not null default ''employee'''),
    ('memberships','scope','text not null default ''self'''),
    ('memberships','active','boolean not null default true'),
    ('memberships','invited_by','uuid'),
    ('organizations','manager_id','uuid'),
    ('organizations','blocked','boolean not null default false'),
    ('records','org_id','uuid'),
    ('rates','org_id','uuid'),
    ('closed_months','org_id','uuid'),
    ('pay_items','org_id','uuid'),
    ('organization_roles','org_id','uuid'),
    ('user_settings','org_id','uuid'),
    ('audit_log','org_id','uuid'),
    ('transfers','dest_org_id','uuid'),
    ('invitations','status','text not null default ''pending'''),
    ('invitee_links','org_id','uuid'),
    ('invitee_links','invitee_id','uuid'),
    ('invitee_links','inviter_id','uuid'),
    ('invitee_links','email','text'),
    ('invitee_links','invitee_name','text'),
    ('invitee_links','role','text'),
    ('invitee_links','updated_at','timestamptz not null default now()')
  ) as v(tbl,col,defn) loop
    if to_regclass('public.'||r.tbl) is not null then
      execute format('alter table public.%I add column if not exists %I %s',
                     r.tbl, r.col, r.defn);
    end if;
  end loop;
end;
$$;

create or replace function
public.update_descendant_member(
p_membership uuid,
p_first_name text,
p_last_name text,
p_email text,
p_role text,
p_branch uuid,
p_branch_set boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
m public.memberships%rowtype;
v_role text;
v_perms jsonb;
begin
if not public.can_manage_descendant(
p_membership
) then
raise exception 'Not allowed';
end if;
select * into m
from public.memberships
where id = p_membership;
v_role := coalesce(p_role, m.role);
if not public.valid_org_role(
m.org_id,
v_role
) then
raise exception 'Bad role';
end if;
if v_role = 'manager'
and not public.is_owner() then
raise exception 'Not allowed';
end if;
v_perms := public.role_perms_org(
m.org_id,
v_role
);
if public.is_owner() then
insert into public.profiles (
id,
first_name,
last_name,
display_name
)
values (
m.user_id,
coalesce(p_first_name, ''),
coalesce(p_last_name, ''),
trim(
coalesce(p_first_name, '')
|| ' '
|| coalesce(p_last_name, '')
)
)
on conflict (id) do update
set first_name = excluded.first_name,
last_name = excluded.last_name,
display_name = excluded.display_name;
if coalesce(btrim(p_email), '') <> '' then
update public.user_emails
set is_primary = false
where user_id = m.user_id
and email <>
lower(btrim(p_email))::citext;
insert into public.user_emails (
user_id,
email,
is_primary
)
values (
m.user_id,
lower(btrim(p_email))::citext,
true
)
on conflict (email) do update
set is_primary = true;
end if;
end if;
update public.memberships
set role = v_role,
scope = case
when v_role in (
'manager',
'sales_manager',
'accountant'
)
or coalesce(
(v_perms ->> 'view_members')::boolean,
false
)
or coalesce(
(v_perms ->> 'view_reports')::boolean,
false
)
or coalesce(
(v_perms ->> 'export_payroll')::boolean,
false
)
then 'all'
when p_branch is not null then 'branch'
else scope
end
where id = p_membership;
if p_branch_set then
delete from public.membership_branches
where membership_id = p_membership;
if p_branch is not null then
insert into
public.membership_branches (
membership_id,
branch_id
)
values (
p_membership,
p_branch
)
on conflict do nothing;
end if;
end if;
end;
$$;
revoke all on function
public.update_descendant_member(
uuid, text, text, text,
text, uuid, boolean
)
from public;
grant execute on function
public.update_descendant_member(
uuid, text, text, text,
text, uuid, boolean
)
to authenticated;

create or replace function
public.update_my_invitee_link(
p_link uuid,
p_first_name text,
p_last_name text,
p_email text,
p_role text,
p_branch uuid,
p_branch_set boolean)
returns void
as $$
declare
l public.invitee_links%rowtype;
v_email text :=
lower(btrim(coalesce(
p_email, '')));
m public.memberships%rowtype;
begin
l := public.my_invitee_link(
p_link);
if l.org_id is not null
and not public.valid_org_role(
l.org_id,
p_role
) then
raise exception 'Bad role';
end if;
if l.org_id is null
and p_role like 'custom:%' then
raise exception 'Bad role';
end if;
if p_role = 'manager'
and not public.is_owner()
then
raise exception 'Not allowed';
end if;
if v_email !~
'^[^@\s]+@[^@\s]+\.[^@\s]+$'
then
raise exception 'Bad email';
end if;
if (public.is_owner() or l.invitee_id is null) and exists (
select 1
from public.invitee_links x
where x.inviter_id =
auth.uid()
and x.id <> l.id
and lower(x.email) =
v_email) then
raise exception 'Duplicate';
end if;
update public.invitee_links
set email = case when public.is_owner() or l.invitee_id is null then v_email else email end,
invitee_name = case when public.is_owner() or l.invitee_id is null then btrim(
coalesce(p_first_name, '')
|| ' ' ||
coalesce(p_last_name, '')) else invitee_name end,
role = p_role,
updated_at = now()
where id = l.id;
update public.invitations
set email = case when public.is_owner() or l.invitee_id is null then v_email::citext else email end,
role = p_role
where invited_by = auth.uid()
and (l.org_id is null or org_id = l.org_id)
and lower(email::text) =
lower(l.email)
and status = 'pending';
if l.invitee_id is null then
return;
end if;
if public.is_owner() and exists (
select 1
from public.user_emails e
where e.email =
v_email::citext
and e.user_id <>
l.invitee_id) then
raise exception 'Duplicate';
end if;
if public.is_owner() then
insert into public.profiles (
id, first_name,
last_name, display_name)
values (
l.invitee_id,
coalesce(p_first_name, ''),
coalesce(p_last_name, ''),
btrim(coalesce(
p_first_name, '')
|| ' ' || coalesce(
p_last_name, '')))
on conflict (id) do update
set first_name =
excluded.first_name,
last_name =
excluded.last_name,
display_name =
excluded.display_name;
update public.user_emails
set is_primary = false
where user_id =
l.invitee_id
and email <>
v_email::citext;
insert into
public.user_emails (
user_id, email,
is_primary)
values (
l.invitee_id,
v_email::citext, true)
on conflict (email)
do update set
is_primary = true;
end if;
select * into m
from public.memberships
where user_id =
l.invitee_id
and (public.is_owner() or org_id = l.org_id)
order by case
when invited_by =
auth.uid() then 0
else 1 end, role
limit 1;
if found then
if p_branch is not null
and not exists (
select 1
from public.branches b
where b.id = p_branch
and b.org_id = m.org_id)
then
raise exception 'Bad branch';
end if;
update public.memberships
set role = p_role,
scope = case
when p_role in (
'manager',
'sales_manager',
'accountant')
or coalesce(
(
public.role_perms_org(
m.org_id,
p_role
) ->> 'view_members'
)::boolean,
false
)
or coalesce(
(
public.role_perms_org(
m.org_id,
p_role
) ->> 'view_reports'
)::boolean,
false
)
or coalesce(
(
public.role_perms_org(
m.org_id,
p_role
) ->> 'export_payroll'
)::boolean,
false
)
then 'all'
when p_branch_set
and p_branch is not null
then 'branch'
when p_branch_set
then 'self'
else scope end
where id = m.id;
if p_branch_set then
delete from
public.membership_branches
where membership_id = m.id;
end if;
if p_branch_set
and p_branch is not null then
insert into
public.membership_branches
(membership_id, branch_id)
values (m.id, p_branch)
on conflict do nothing;
end if;
if p_role = 'manager' then
update
public.organizations
set manager_id =
l.invitee_id
where id = m.org_id;
elsif m.role = 'manager'
then
update
public.organizations
set manager_id = null
where id = m.org_id
and manager_id =
l.invitee_id;
end if;
end if;
end;
$$
language plpgsql
security definer
set search_path = public;
grant execute on function
public.update_my_invitee_link(
uuid, text, text,
text, text, uuid,
boolean)
to authenticated;

notify pgrst, 'reload schema';
commit;

begin;

-- Live-schema guard (4.62): work against the real tables
-- public.memberships / public.records / public.profiles
-- (display_name). Optional columns are added only if missing;
-- no parallel organization_memberships/organization_invites
-- tables and no bigint organization ids are ever created.
do $$
declare r record;
begin
  for r in select * from (values
    ('profiles','display_name','text not null default '''''),
    ('profiles','first_name','text not null default '''''),
    ('profiles','last_name','text not null default '''''),
    ('profiles','platform_owner','boolean not null default false'),
    ('memberships','role','text not null default ''employee'''),
    ('memberships','scope','text not null default ''self'''),
    ('memberships','active','boolean not null default true'),
    ('memberships','invited_by','uuid'),
    ('organizations','manager_id','uuid'),
    ('organizations','blocked','boolean not null default false'),
    ('records','org_id','uuid'),
    ('rates','org_id','uuid'),
    ('closed_months','org_id','uuid'),
    ('pay_items','org_id','uuid'),
    ('organization_roles','org_id','uuid'),
    ('user_settings','org_id','uuid'),
    ('audit_log','org_id','uuid'),
    ('transfers','dest_org_id','uuid'),
    ('invitations','status','text not null default ''pending'''),
    ('invitee_links','org_id','uuid'),
    ('invitee_links','invitee_id','uuid'),
    ('invitee_links','inviter_id','uuid'),
    ('invitee_links','email','text'),
    ('invitee_links','invitee_name','text'),
    ('invitee_links','role','text'),
    ('invitee_links','updated_at','timestamptz not null default now()')
  ) as v(tbl,col,defn) loop
    if to_regclass('public.'||r.tbl) is not null then
      execute format('alter table public.%I add column if not exists %I %s',
                     r.tbl, r.col, r.defn);
    end if;
  end loop;
end;
$$;
alter table public.organizations
add column if not exists
blocked boolean not null
default false;
create or replace function
public.delete_organization(p_org uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
if not public.is_owner() then
raise exception 'Not allowed';
end if;
if not exists (
select 1
from public.organizations
where id = p_org
) then
raise exception 'Organization not found';
end if;
if to_regclass(
'public.membership_branches'
) is not null then
delete from public.membership_branches mb
using public.memberships m
where mb.membership_id = m.id
and m.org_id = p_org;
delete from public.membership_branches mb
using public.branches b
where mb.branch_id = b.id
and b.org_id = p_org;
end if;
if to_regclass(
'public.pay_items'
) is not null then
execute
'delete from public.pay_items where org_id = $1'
using p_org;
end if;
if to_regclass(
'public.organization_roles'
) is not null then
execute
'delete from public.organization_roles where org_id = $1'
using p_org;
end if;
delete from public.records
where org_id = p_org;
delete from public.rates
where org_id = p_org;
delete from public.invitations
where org_id = p_org;
delete from public.memberships
where org_id = p_org;
delete from public.branches
where org_id = p_org;
delete from public.closed_months
where org_id = p_org;
if to_regclass(
'public.user_settings'
) is not null then
delete from public.user_settings
where org_id = p_org;
end if;
if to_regclass(
'public.invitee_links'
) is not null then
delete from public.invitee_links
where org_id = p_org;
end if;
if to_regclass(
'public.audit_log'
) is not null then
delete from public.audit_log
where org_id = p_org;
end if;
if to_regclass(
'public.transfers'
) is not null then
delete from public.transfers
where dest_org_id = p_org;
end if;
delete from public.organizations
where id = p_org;
end;
$$;
revoke all on function
public.delete_organization(uuid)
from public;
grant execute on function
public.delete_organization(uuid)
to authenticated;
notify pgrst, 'reload schema';
commit;

-- Version 4.64 final: only مدیر برنامه may delete an organization.
-- Same as platform-manager-delete-organization.sql.
begin;

-- Version 4.64: only مدیر برنامه (platform manager) may
-- delete an organization. Organization managers cannot.
-- Live-schema guard: work against the real tables
-- public.memberships / public.records / public.profiles
-- (display_name). Optional columns are added only if missing;
-- no parallel organization_memberships/organization_invites
-- tables and no bigint organization ids are ever created.
do $$
declare r record;
begin
  for r in select * from (values
    ('profiles','display_name','text not null default '''''),
    ('profiles','first_name','text not null default '''''),
    ('profiles','last_name','text not null default '''''),
    ('profiles','platform_owner','boolean not null default false'),
    ('memberships','role','text not null default ''employee'''),
    ('memberships','scope','text not null default ''self'''),
    ('memberships','active','boolean not null default true'),
    ('memberships','invited_by','uuid'),
    ('organizations','manager_id','uuid'),
    ('organizations','blocked','boolean not null default false'),
    ('records','org_id','uuid'),
    ('rates','org_id','uuid'),
    ('closed_months','org_id','uuid'),
    ('pay_items','org_id','uuid'),
    ('organization_roles','org_id','uuid'),
    ('user_settings','org_id','uuid'),
    ('audit_log','org_id','uuid'),
    ('transfers','dest_org_id','uuid'),
    ('invitations','status','text not null default ''pending'''),
    ('invitee_links','org_id','uuid'),
    ('invitee_links','invitee_id','uuid'),
    ('invitee_links','inviter_id','uuid'),
    ('invitee_links','email','text'),
    ('invitee_links','invitee_name','text'),
    ('invitee_links','role','text'),
    ('invitee_links','updated_at','timestamptz not null default now()')
  ) as v(tbl,col,defn) loop
    if to_regclass('public.'||r.tbl) is not null then
      execute format('alter table public.%I add column if not exists %I %s',
                     r.tbl, r.col, r.defn);
    end if;
  end loop;
end;
$$;
alter table public.organizations
add column if not exists
blocked boolean not null
default false;
create or replace function
public.delete_organization(p_org uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
if not public.is_owner() then
raise exception 'Not allowed';
end if;
if not exists (
select 1
from public.organizations
where id = p_org
) then
raise exception 'Organization not found';
end if;
if to_regclass(
'public.membership_branches'
) is not null then
delete from public.membership_branches mb
using public.memberships m
where mb.membership_id = m.id
and m.org_id = p_org;
delete from public.membership_branches mb
using public.branches b
where mb.branch_id = b.id
and b.org_id = p_org;
end if;
if to_regclass(
'public.pay_items'
) is not null then
execute
'delete from public.pay_items where org_id = $1'
using p_org;
end if;
if to_regclass(
'public.organization_roles'
) is not null then
execute
'delete from public.organization_roles where org_id = $1'
using p_org;
end if;
delete from public.records
where org_id = p_org;
delete from public.rates
where org_id = p_org;
delete from public.invitations
where org_id = p_org;
delete from public.memberships
where org_id = p_org;
delete from public.branches
where org_id = p_org;
delete from public.closed_months
where org_id = p_org;
if to_regclass(
'public.user_settings'
) is not null then
delete from public.user_settings
where org_id = p_org;
end if;
if to_regclass(
'public.invitee_links'
) is not null then
delete from public.invitee_links
where org_id = p_org;
end if;
if to_regclass(
'public.audit_log'
) is not null then
delete from public.audit_log
where org_id = p_org;
end if;
if to_regclass(
'public.transfers'
) is not null then
delete from public.transfers
where dest_org_id = p_org;
end if;
delete from public.organizations
where id = p_org;
end;
$$;
revoke all on function
public.delete_organization(uuid)
from public;
grant execute on function
public.delete_organization(uuid)
to authenticated;
notify pgrst, 'reload schema';
commit;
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

-- No whole-user deletion. Removing a person removes only their
-- membership in one organization; their account and other
-- organizations remain. Blocked users stay signed in and see no
-- organization (handled in the app).
begin;
drop function if exists public.delete_my_invitee(uuid);
drop function if exists public.delete_my_invitee_link(uuid);
drop function if exists public.delete_descendant_user(uuid);
drop function if exists public.delete_user_account(uuid);
notify pgrst, 'reload schema';
commit;

-- invite-members-authorized (Version 4.96)
-- Version 5.06: in Invitations, organization members are shown
-- to a current user with member-management access for
-- remove-from-organization, edit-invitation and block. The
-- accountant sees all members, including the manager and self,
-- view-only unless member-management access is also granted.
-- The program manager sees only managers and assistant
-- managers invited by the program manager, never others.
-- Run once in Supabase SQL Editor; idempotent.

begin;

create or replace function public.can_manage_org_members(
  p_org uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((
    select case
      when public.is_owner() then false
      when coalesce(o.blocked, false) then false
      when coalesce(pr.blocked, false) then false
      when m.role in ('manager', 'assistant_manager') then true
      when jsonb_typeof(m.perms -> 'manage_members') = 'boolean'
        then (m.perms ->> 'manage_members')::boolean
      else coalesce((
        public.role_perms_org(p_org, m.role)
          ->> 'manage_members')::boolean, false)
    end
    from public.memberships m
    join public.organizations o on o.id = m.org_id
    left join public.profiles pr on pr.id = m.user_id
    where m.org_id = p_org
      and m.user_id = auth.uid()
      and m.active
      and coalesce(m.status, 'active') <> 'blocked'
    limit 1), false);
$$;
revoke all on function public.can_manage_org_members(uuid)
  from public;
grant execute on function public.can_manage_org_members(uuid)
  to authenticated;

-- The same authorized user may perform the three member actions.
-- Existing ancestor rights outside this section are preserved.
-- A manager target remains program-manager-only; the assistant
-- manager cannot edit, remove or block the organization manager.
create or replace function public.can_manage_descendant(
  p_membership uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.memberships m
    where m.id = p_membership
      and m.user_id <> auth.uid()
      and not exists (
        select 1 from public.profiles p
        where p.id = m.user_id
          and coalesce(p.platform_owner, false))
      and (
        public.is_owner()
        or (
          m.role <> 'manager'
          and (
            public.can_manage_org_members(m.org_id)
            or public.is_ancestor_of(m.org_id, m.user_id)
          )
        )
      )
  );
$$;
revoke all on function public.can_manage_descendant(uuid)
  from public;
grant execute on function public.can_manage_descendant(uuid)
  to authenticated;

create or replace function public.can_act_on_org_member(
  p_membership uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.memberships m
    where m.id = p_membership
      and m.user_id <> auth.uid()
      and not exists (
        select 1 from public.profiles p
        where p.id = m.user_id
          and coalesce(p.platform_owner, false))
      and (
        (public.is_owner()
          and m.role in ('manager', 'assistant_manager')
          and (m.invited_by = auth.uid()
               or lower(coalesce(m.invited_by_email, '')) =
                  lower(coalesce((select u.email from auth.users u
                                  where u.id = auth.uid()), ''))))
        or exists (
          select 1 from public.memberships me
          join public.organizations oo on oo.id = me.org_id
          left join public.profiles mp on mp.id = me.user_id
          where me.org_id = m.org_id
            and me.user_id = auth.uid()
            and me.active
            and coalesce(me.status, 'active') <> 'blocked'
            and not coalesce(oo.blocked, false)
            and not coalesce(mp.blocked, false)
            and me.role in ('manager', 'assistant_manager',
                            'sales_manager')
            and public.role_rank(m.role) >
                public.role_rank(me.role)
            and (me.role = 'manager'
                 or public.is_ancestor_of(m.org_id, m.user_id)))
      )
  );
$$;
revoke all on function public.can_act_on_org_member(uuid)
  from public;
grant execute on function public.can_act_on_org_member(uuid)
  to authenticated;

drop function if exists public.invite_org_members(uuid);
create function public.invite_org_members(p_org uuid)
returns table (
  membership_id uuid,
  user_id uuid,
  name text,
  email text,
  role text,
  branch_names text,
  inviter_name text,
  inviter_email text,
  invited_by uuid,
  status text,
  first_name text,
  last_name text,
  blocked boolean,
  branch_id uuid,
  branch_ids uuid[],
  membership_org_id uuid,
  can_invite_override boolean,
  manage_access_override boolean,
  edit_financial_override boolean,
  can_edit_financial boolean,
  pay_settings jsonb
)
language sql
stable
security definer
set search_path = public
as $$
  select
    m.id,
    m.user_id,
    coalesce(nullif(trim(concat_ws(' ',
      pr.first_name, pr.last_name)), ''),
      pr.display_name, ''),
    coalesce(
      (select e.email from public.user_emails e
       where e.user_id = m.user_id
       order by e.is_primary desc limit 1),
      (select u.email from auth.users u
       where u.id = m.user_id), ''),
    m.role,
    coalesce((select string_agg(b.name, ', ' order by b.name)
              from public.membership_branches mb
              join public.branches b on b.id = mb.branch_id
              where mb.membership_id = m.id), ''),
    coalesce(nullif(trim(concat_ws(' ',
      ip.first_name, ip.last_name)), ''),
      ip.display_name, ''),
    coalesce(nullif(m.invited_by_email, ''),
      (select e.email from public.user_emails e
       where e.user_id = m.invited_by
       order by e.is_primary desc limit 1),
      (select u.email from auth.users u
       where u.id = m.invited_by), ''),
    m.invited_by,
    coalesce(m.status, 'active'),
    coalesce(pr.first_name, ''),
    coalesce(pr.last_name, ''),
    coalesce(pr.blocked, false)
      or coalesce(m.status, 'active') = 'blocked',
    (select mb.branch_id
     from public.membership_branches mb
     where mb.membership_id = m.id
     limit 1),
    (select array_agg(mb.branch_id order by b.name)
     from public.membership_branches mb
     join public.branches b on b.id = mb.branch_id
     where mb.membership_id = m.id),
    m.org_id,
    case when jsonb_typeof(
      m.perms -> 'can_invite') = 'boolean'
      then (m.perms ->> 'can_invite')::boolean end,
    case when jsonb_typeof(
      m.perms -> 'manage_access') = 'boolean'
      then (m.perms ->> 'manage_access')::boolean end,
    case when jsonb_typeof(
      m.perms -> 'edit_financial_settings') = 'boolean'
      then (m.perms ->> 'edit_financial_settings')::boolean end,
    false,
    null::jsonb
  from public.memberships m
  left join public.profiles pr on pr.id = m.user_id
  left join public.profiles ip on ip.id = m.invited_by
  where m.org_id = p_org
    and m.active
    and ((public.is_owner()
           and m.role in ('manager', 'assistant_manager')
           and (m.invited_by = auth.uid()
                or lower(coalesce(m.invited_by_email, '')) =
                   lower(coalesce((select u.email from auth.users u
                                   where u.id = auth.uid()), ''))))
         or public.can_manage_org_members(p_org)
         or exists (select 1 from public.memberships me
                    join public.organizations oo on oo.id = me.org_id
                    left join public.profiles mp on mp.id = me.user_id
                    where me.org_id = p_org
                      and me.user_id = auth.uid()
                      and me.active
                      and me.role in ('accountant', 'sales_manager')
                      and coalesce(me.status, 'active') <> 'blocked'
                      and not coalesce(oo.blocked, false)
                      and not coalesce(mp.blocked, false)))
    and not coalesce(pr.platform_owner, false)
  order by public.role_rank(m.role), 3, 4;
$$;
revoke all on function public.invite_org_members(uuid)
  from public;
grant execute on function public.invite_org_members(uuid)
  to authenticated;

notify pgrst, 'reload schema';
commit;

-- The three member actions use the strict hierarchy helper.
create or replace function public.set_descendant_blocked(
  p_membership uuid, p_blocked boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare m public.memberships%rowtype;
begin
  if not public.can_act_on_org_member(p_membership) then
    raise exception 'Not allowed';
  end if;
  select * into m from public.memberships where id = p_membership;
  update public.profiles set blocked = p_blocked
  where id = m.user_id;
end;
$$;
revoke all on function public.set_descendant_blocked(uuid, boolean)
  from public;
grant execute on function public.set_descendant_blocked(uuid, boolean)
  to authenticated;

create or replace function public.remove_descendant_org(
  p_membership uuid, p_target_membership uuid)
returns void
language plpgsql security definer set search_path = public
as $$
declare anchor public.memberships%rowtype;
        t public.memberships%rowtype;
        v_email text;
begin
  if not public.can_act_on_org_member(p_membership) then
    raise exception 'Not allowed';
  end if;
  select * into anchor from public.memberships where id = p_membership;
  select * into t from public.memberships
  where id = p_target_membership;
  if not found or t.user_id <> anchor.user_id then
    raise exception 'Not found';
  end if;
  if t.id <> anchor.id then
    raise exception 'Not allowed';
  end if;
  select lower(email) into v_email from auth.users where id = t.user_id;
  if t.role = 'manager' then
    update public.organizations set manager_id = null
    where id = t.org_id and manager_id = t.user_id;
  end if;
  delete from public.memberships where id = t.id;
  perform public.cleanup_removed_org_member(t.org_id, t.user_id, v_email);
end;
$$;
revoke all on function public.remove_descendant_org(uuid, uuid)
  from public;
grant execute on function public.remove_descendant_org(uuid, uuid)
  to authenticated;

create or replace function
public.update_descendant_member(
p_membership uuid,
p_first_name text,
p_last_name text,
p_email text,
p_role text,
p_branch uuid,
p_branch_set boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
m public.memberships%rowtype;
v_role text;
v_perms jsonb;
begin
if not public.can_act_on_org_member(
p_membership
) then
raise exception 'Not allowed';
end if;
select * into m
from public.memberships
where id = p_membership;
v_role := coalesce(p_role, m.role);
if not public.valid_org_role(
m.org_id,
v_role
) then
raise exception 'Bad role';
end if;
if v_role = 'manager'
and not public.is_owner() then
raise exception 'Not allowed';
end if;
v_perms := public.role_perms_org(
m.org_id,
v_role
);
if public.is_owner() then
insert into public.profiles (
id,
first_name,
last_name,
display_name
)
values (
m.user_id,
coalesce(p_first_name, ''),
coalesce(p_last_name, ''),
trim(
coalesce(p_first_name, '')
|| ' '
|| coalesce(p_last_name, '')
)
)
on conflict (id) do update
set first_name = excluded.first_name,
last_name = excluded.last_name,
display_name = excluded.display_name;
if coalesce(btrim(p_email), '') <> '' then
update public.user_emails
set is_primary = false
where user_id = m.user_id
and email <>
lower(btrim(p_email))::citext;
insert into public.user_emails (
user_id,
email,
is_primary
)
values (
m.user_id,
lower(btrim(p_email))::citext,
true
)
on conflict (email) do update
set is_primary = true;
end if;
end if;
update public.memberships
set role = v_role,
scope = case
when v_role in (
'manager',
'sales_manager',
'accountant'
)
or coalesce(
(v_perms ->> 'view_members')::boolean,
false
)
or coalesce(
(v_perms ->> 'view_reports')::boolean,
false
)
or coalesce(
(v_perms ->> 'export_payroll')::boolean,
false
)
then 'all'
when p_branch is not null then 'branch'
else scope
end
where id = p_membership;
if p_branch_set then
delete from public.membership_branches
where membership_id = p_membership;
if p_branch is not null then
insert into
public.membership_branches (
membership_id,
branch_id
)
values (
p_membership,
p_branch
)
on conflict do nothing;
end if;
end if;
end;
$$;
revoke all on function
public.update_descendant_member(
uuid, text, text, text,
text, uuid, boolean
)
from public;
grant execute on function
public.update_descendant_member(
uuid, text, text, text,
text, uuid, boolean
)
to authenticated;
commit;
