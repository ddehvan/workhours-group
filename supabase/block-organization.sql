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
if not (public.is_owner() or exists (select 1 from public.memberships m join public.organizations o on o.id=m.org_id where m.org_id=p_org and m.user_id=auth.uid() and m.role='manager' and m.active and not coalesce(o.blocked,false))) then
raise exception 'Not allowed';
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

-- Departments (بخش‌ها): one general term; each department has a type.
-- Built-in types: 'branch' = store (مغازه), 'storage' = warehouse (انبار).
-- The organization manager may also define a custom type name, stored in
-- branches.kind. Departments are managed only by the organization manager,
-- not by the program manager (platform owner). Idempotent: safe to re-run
-- whether or not the earlier parts of this file were already applied.
begin;
alter table public.branches
drop constraint if exists branches_kind_check;
alter table public.branches
add constraint branches_kind_check
check (char_length(btrim(kind)) between 1 and 60);
drop policy if exists branches_insert on public.branches;
drop policy if exists branches_update on public.branches;
drop policy if exists branches_delete on public.branches;
create policy branches_insert
on public.branches
for insert
with check (
public.is_member(org_id)
and public.my_role(org_id) = 'manager'
);
create policy branches_update
on public.branches
for update
using (
public.is_member(org_id)
and public.my_role(org_id) = 'manager'
)
with check (
public.is_member(org_id)
and public.my_role(org_id) = 'manager'
);
create policy branches_delete
on public.branches
for delete
using (
public.is_member(org_id)
and public.my_role(org_id) = 'manager'
);
commit;

-- Personal invitation link check (Prototype 1.7): registration is shown only
-- to someone opening their own ?invite=<uuid> link. Anon-safe: returns the
-- invited email/org/role only while that invitation is pending and unexpired.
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

-- My invitees only (Prototype 1.8): the program manager can view, remove
-- and block ONLY people he himself invited into an organization
-- (invitations.invited_by = him). People the organization manager invited
-- are not his to remove/block. invited_by is carried onto the membership
-- at acceptance; existing accepted invitations are backfilled (including
-- his second account accepted as Berre manager from his own invitation).
-- Block = memberships.status 'blocked' + active false, so every existing
-- RLS check on active cuts that person's access to this organization only.
begin;
alter table public.memberships
add column if not exists status text not null default 'active';
alter table public.memberships
drop constraint if exists memberships_status_check;
alter table public.memberships
add constraint memberships_status_check
check (status in ('active', 'blocked'));
alter table public.memberships
add column if not exists invited_by uuid references public.profiles(id) on delete set null;
update public.memberships
set status = case when active then 'active' else 'blocked' end
where status is distinct from case when active then 'active' else 'blocked' end;
update public.memberships m
set invited_by = i.invited_by
from public.invitations i
join auth.users ue
on lower(ue.email::text) = lower(i.email::text)
where i.org_id = m.org_id
and ue.id = m.user_id
and i.status = 'accepted'
and i.invited_by is not null
and m.invited_by is null;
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
(org_id, user_id, role, scope, active, status, invited_by)
values (
inv.org_id,
auth.uid(),
inv.role,
case
when inv.role in ('manager', 'sales_manager', 'accountant') then 'all'
when inv.branch_id is not null then 'branch'
else 'self'
end,
true,
'active',
inv.invited_by
)
on conflict (org_id, user_id)
do update
set role = excluded.role,
scope = excluded.scope,
active = true,
status = 'active',
invited_by = excluded.invited_by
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
drop policy if exists memberships_manager_write on public.memberships;
create policy memberships_manager_write
on public.memberships
for all
using (
not public.is_owner()
and public.is_member(org_id)
and public.my_role(org_id) in ('manager', 'sales_manager', 'accountant')
)
with check (
not public.is_owner()
and public.is_member(org_id)
and public.my_role(org_id) in ('manager', 'sales_manager', 'accountant')
);
drop policy if exists memberships_owner_insert_self on public.memberships;
create policy memberships_owner_insert_self
on public.memberships
for insert
with check (
public.is_owner()
and user_id = auth.uid()
);
drop policy if exists memberships_owner_own_invitees_update on public.memberships;
create policy memberships_owner_own_invitees_update
on public.memberships
for update
using (
public.is_owner()
and invited_by = auth.uid()
and user_id <> auth.uid()
)
with check (
public.is_owner()
and invited_by = auth.uid()
and user_id <> auth.uid()
);
drop policy if exists memberships_owner_own_invitees_delete on public.memberships;
create policy memberships_owner_own_invitees_delete
on public.memberships
for delete
using (
public.is_owner()
and invited_by = auth.uid()
and user_id <> auth.uid()
);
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
)
with check (
(public.is_owner() and invited_by = auth.uid())
or (
not public.is_owner()
and public.is_member(org_id)
and public.my_role(org_id) = 'manager'
and role <> 'manager'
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
(public.is_owner() and m.invited_by = auth.uid())
or (
not public.is_owner()
and public.is_member(m.org_id)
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
(public.is_owner() and m.invited_by = auth.uid())
or (
not public.is_owner()
and public.is_member(m.org_id)
and public.my_role(m.org_id) in ('manager', 'sales_manager', 'accountant')
)
)
)
);
commit;
begin;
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
