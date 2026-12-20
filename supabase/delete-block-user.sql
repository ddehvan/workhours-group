begin;
alter table public.profiles
add column if not exists
blocked boolean
not null default false;
alter table public.profiles
add column if not exists
blocked_at timestamptz;
alter table public.profiles
add column if not exists
blocked_by uuid;
alter table public.organizations
add column if not exists
blocked boolean
not null default false;
alter table public.organizations
add column if not exists
blocked_by uuid;
alter table public.memberships
add column if not exists
status text
not null default 'active';
alter table public.memberships
add column if not exists
invited_by uuid;
alter table public.profiles
drop constraint if exists
profiles_id_fkey;
alter table public.profiles
add constraint
profiles_id_fkey
foreign key (id)
references auth.users(id)
on delete cascade;
alter table public.profiles
drop constraint if exists
profiles_blocked_by_fkey;
alter table public.profiles
add constraint
profiles_blocked_by_fkey
foreign key (blocked_by)
references public.profiles(id)
on delete set null;
alter table public.user_emails
drop constraint if exists
user_emails_user_id_fkey;
alter table public.user_emails
add constraint
user_emails_user_id_fkey
foreign key (user_id)
references public.profiles(id)
on delete cascade;
alter table public.organizations
drop constraint if exists
organizations_manager_id_fkey;
alter table public.organizations
add constraint
organizations_manager_id_fkey
foreign key (manager_id)
references public.profiles(id)
on delete set null;
alter table public.organizations
drop constraint if exists
organizations_created_by_fkey;
alter table public.organizations
add constraint
organizations_created_by_fkey
foreign key (created_by)
references public.profiles(id)
on delete set null;
alter table public.organizations
drop constraint if exists
organizations_blocked_by_fkey;
alter table public.organizations
add constraint
organizations_blocked_by_fkey
foreign key (blocked_by)
references public.profiles(id)
on delete set null;
alter table public.memberships
drop constraint if exists
memberships_user_id_fkey;
alter table public.memberships
add constraint
memberships_user_id_fkey
foreign key (user_id)
references public.profiles(id)
on delete cascade;
alter table public.memberships
drop constraint if exists
memberships_supervisor_id_fkey;
alter table public.memberships
add constraint
memberships_supervisor_id_fkey
foreign key (supervisor_id)
references public.profiles(id)
on delete set null;
alter table public.memberships
drop constraint if exists
memberships_invited_by_fkey;
alter table public.memberships
add constraint
memberships_invited_by_fkey
foreign key (invited_by)
references public.profiles(id)
on delete set null;
alter table public.invitations
drop constraint if exists
invitations_invited_by_fkey;
alter table public.invitations
add constraint
invitations_invited_by_fkey
foreign key (invited_by)
references public.profiles(id)
on delete set null;
alter table public.invitations
drop constraint if exists
invitations_branch_id_fkey;
alter table public.invitations
add constraint
invitations_branch_id_fkey
foreign key (branch_id)
references public.branches(id)
on delete set null;
alter table public.rates
drop constraint if exists
rates_user_id_fkey;
alter table public.rates
add constraint
rates_user_id_fkey
foreign key (user_id)
references public.profiles(id)
on delete cascade;
alter table public.rates
drop constraint if exists
rates_changed_by_fkey;
alter table public.rates
add constraint
rates_changed_by_fkey
foreign key (changed_by)
references public.profiles(id)
on delete set null;
alter table public.records
drop constraint if exists
records_user_id_fkey;
alter table public.records
add constraint
records_user_id_fkey
foreign key (user_id)
references public.profiles(id)
on delete cascade;
alter table public.records
drop constraint if exists
records_branch_id_fkey;
alter table public.records
add constraint
records_branch_id_fkey
foreign key (branch_id)
references public.branches(id)
on delete set null;
alter table public.closed_months
drop constraint if exists
closed_months_closed_by_fkey;
alter table public.closed_months
add constraint
closed_months_closed_by_fkey
foreign key (closed_by)
references public.profiles(id)
on delete set null;
create or replace function
public.my_invitee_user(
p_membership uuid)
returns uuid
as $$
declare
m public.memberships%rowtype;
begin
if not public.is_owner() then
raise exception 'Not allowed';
end if;
select * into m
from public.memberships
where id = p_membership;
if not found then
raise exception 'Not found';
end if;
if m.user_id = auth.uid() then
raise exception 'Not allowed';
end if;
if not (
m.invited_by = auth.uid()
or m.role = 'manager'
) then
raise exception 'Not allowed';
end if;
if exists (
select 1
from public.profiles p
where p.id = m.user_id
and p.platform_owner
) then
raise exception 'Not allowed';
end if;
return m.user_id;
end;
$$
language plpgsql
security definer
set search_path = public;
revoke all on function
public.my_invitee_user(uuid)
from public, anon, authenticated;
create or replace function
public.delete_my_invitee(
p_membership uuid)
returns void
as $$
declare
v_user uuid :=
public.my_invitee_user(
p_membership);
begin
delete from auth.users
where id = v_user;
delete from public.profiles
where id = v_user;
end;
$$
language plpgsql
security definer
set search_path = public;
grant execute on function
public.delete_my_invitee(uuid)
to authenticated;
create or replace function
public.set_my_invitee_blocked(
p_membership uuid,
p_blocked boolean)
returns void
as $$
declare
v_user uuid :=
public.my_invitee_user(
p_membership);
begin
update public.profiles
set blocked = p_blocked,
blocked_at = case
when p_blocked then now()
else null end,
blocked_by = case
when p_blocked then auth.uid()
else null end
where id = v_user;
update public.memberships
set status = case
when p_blocked
then 'blocked'
else 'active' end,
active = not p_blocked
where user_id = v_user;
end;
$$
language plpgsql
security definer
set search_path = public;
grant execute on function
public.set_my_invitee_blocked(
uuid, boolean)
to authenticated;
create or replace function
public.my_blocked()
returns boolean
as $$
select coalesce((
select blocked
from public.profiles
where id = auth.uid()
), false)
or exists (
select 1
from public.memberships
where user_id = auth.uid()
and status = 'blocked'
);
$$
language sql
stable
security definer
set search_path = public;
grant execute on function
public.my_blocked()
to authenticated;
create or replace function
public.my_invitee_orgs(
p_membership uuid)
returns table (
membership_id uuid,
org_id uuid,
org_name text,
role text,
status text)
as $$
declare
v_user uuid :=
public.my_invitee_user(
p_membership);
begin
return query
select m.id, o.id, o.name,
m.role, m.status
from public.memberships m
join public.organizations o
on o.id = m.org_id
where m.user_id = v_user
order by o.name;
end;
$$
language plpgsql
security definer
set search_path = public;
grant execute on function
public.my_invitee_orgs(uuid)
to authenticated;
create or replace function
public.remove_my_invitee_org(
p_membership uuid,
p_target_membership uuid)
returns void
as $$
declare
v_user uuid :=
public.my_invitee_user(
p_membership);
t public.memberships%rowtype;
begin
select * into t
from public.memberships
where id = p_target_membership;
if not found
or t.user_id <> v_user then
raise exception 'Not found';
end if;
if t.role = 'manager' then
update public.organizations
set manager_id = null
where id = t.org_id
and manager_id = v_user;
end if;
delete from public.memberships
where id = t.id;
end;
$$
language plpgsql
security definer
set search_path = public;
grant execute on function
public.remove_my_invitee_org(
uuid, uuid)
to authenticated;
create or replace function
public.is_org_blocked(
p_org uuid)
returns boolean
as $$
select coalesce((
select blocked
from public.organizations
where id = p_org
), false);
$$
language sql
stable
security definer
set search_path = public;
drop function if exists
public.my_pending_invitations();
create function
public.my_pending_invitations()
returns table (
id uuid,
org_id uuid,
org_name text,
email text,
role text,
branch_id uuid,
expires_at timestamptz)
as $$
select i.id, i.org_id, o.name,
i.email::text, i.role,
i.branch_id, i.expires_at
from public.invitations i
join public.organizations o
on o.id = i.org_id
where i.status = 'pending'
and coalesce(
o.blocked, false) = false
and i.expires_at > now()
and lower(i.email::text) =
lower(coalesce(
auth.jwt()->>'email', ''))
order by i.expires_at;
$$
language sql
stable
security definer
set search_path = public;
grant execute on function
public.my_pending_invitations()
to authenticated;
create or replace function
public.accept_invitation(
p_invitation uuid)
returns uuid
as $$
declare
inv public.invitations%rowtype;
mid uuid;
my_email text;
begin
my_email := lower(coalesce(
auth.jwt()->>'email', ''));
select * into inv
from public.invitations
where id = p_invitation
for update;
if not found
or inv.status <> 'pending'
or inv.expires_at <= now()
or public.is_org_blocked(
inv.org_id)
or lower(inv.email::text)
<> my_email then
raise exception 'Unavailable';
end if;
insert into public.profiles(
id, display_name)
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
insert into public.memberships(
org_id, user_id, role, scope,
active, status, invited_by,
supervisor_id)
values (
inv.org_id, auth.uid(),
inv.role,
case when inv.role in (
'manager',
'sales_manager',
'accountant')
then 'all'
when inv.branch_id is not null
then 'branch'
else 'self' end,
true, 'active',
inv.invited_by,
case when inv.role = 'manager'
then null
else inv.invited_by end)
on conflict (org_id, user_id)
do update
set role = excluded.role,
scope = excluded.scope,
active = true,
status = 'active',
invited_by =
excluded.invited_by,
supervisor_id =
excluded.supervisor_id
returning id into mid;
delete from
public.membership_branches
where membership_id = mid;
if inv.branch_id is not null then
insert into
public.membership_branches(
membership_id, branch_id)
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
