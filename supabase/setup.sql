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
