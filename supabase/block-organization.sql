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
