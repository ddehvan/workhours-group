begin;
create or replace function
public.member_perms_org(
p_membership uuid
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
m public.memberships%rowtype;
base jsonb;
k text;
begin
select * into m
from public.memberships
where id = p_membership
and active;
if not found then
return '{}'::jsonb;
end if;
base := public.role_perms_org(
m.org_id, m.role);
foreach k in array array[
'view_invitees',
'can_invite',
'view_members',
'manage_members',
'view_reports',
'export_payroll',
'view_records',
'edit_records',
'delete_records',
'view_branches',
'manage_branches',
'view_financial_settings',
'edit_financial_settings',
'view_access',
'manage_access'
]
loop
if jsonb_typeof(
coalesce(m.perms, '{}'::jsonb)
-> k) = 'boolean'
then
base := base ||
jsonb_build_object(
k,
(m.perms ->> k)::boolean);
end if;
end loop;
if m.role = 'manager' then
base := base || jsonb_build_object(
'view_invitees', true,
'can_invite', true,
'view_members', true,
'manage_members', true,
'view_reports', true,
'export_payroll', true,
'view_records', true,
'edit_records', true,
'delete_records', true,
'view_branches', true,
'manage_branches', true,
'view_financial_settings', true,
'edit_financial_settings', true,
'view_access', true,
'manage_access', true);
end if;
if coalesce(
(base ->> 'can_invite')::boolean,
false)
then
base := base ||
'{"view_invitees":true}'::jsonb;
end if;
if coalesce(
(base ->> 'manage_members')::boolean,
false)
then
base := base ||
'{"view_members":true}'::jsonb;
end if;
if coalesce(
(base ->> 'export_payroll')::boolean,
false)
then
base := base ||
'{"view_reports":true}'::jsonb;
end if;
if coalesce(
(base ->> 'edit_records')::boolean,
false)
or coalesce(
(base ->> 'delete_records')::boolean,
false)
then
base := base ||
'{"view_records":true}'::jsonb;
end if;
if coalesce(
(base ->> 'manage_branches')::boolean,
false)
then
base := base ||
'{"view_branches":true}'::jsonb;
end if;
if coalesce(
(base ->> 'manage_access')::boolean,
false)
then
base := base ||
'{"view_access":true}'::jsonb;
end if;
if coalesce(
(base ->>
'edit_financial_settings')::boolean,
false)
then
base := base || jsonb_build_object(
'view_financial_settings', true);
end if;
return base;
end;
$$;
revoke all on function
public.member_perms_org(uuid)
from public;
grant execute on function
public.member_perms_org(uuid)
to authenticated;
create or replace function
public.can_manage_access_member(
p_org uuid, p_user uuid
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
select coalesce((
select coalesce(
(public.member_perms_org(m.id)
->> 'manage_access')::boolean,
false)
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
public.has_financial_permission(
p_org uuid, p_user uuid
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
select coalesce((
select coalesce(
(public.member_perms_org(m.id)
->> 'edit_financial_settings')
::boolean, false)
from public.memberships m
where m.org_id = p_org
and m.user_id = p_user
and m.active
limit 1), false);
$$;
revoke all on function
public.has_financial_permission(
uuid, uuid)
from public;
grant execute on function
public.has_financial_permission(
uuid, uuid)
to authenticated;
create or replace function
public.member_access_perms(
p_org uuid
)
returns table (
membership_id uuid,
perms jsonb
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
if not (
public.my_role(p_org) = 'manager'
or public.can_manage_access_member(
p_org, auth.uid())
) then
raise exception 'Not allowed';
end if;
return query
select m.id,
coalesce(m.perms, '{}'::jsonb)
from public.memberships m
where m.org_id = p_org
and m.active
and not exists (
select 1
from public.profiles p
where p.id = m.user_id
and coalesce(
p.platform_owner, false)
);
end;
$$;
revoke all on function
public.member_access_perms(uuid)
from public;
grant execute on function
public.member_access_perms(uuid)
to authenticated;
create or replace function
public.set_member_access_type(
p_membership uuid,
p_type text,
p_view boolean,
p_access boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
m public.memberships%rowtype;
defaults jsonb;
new_perms jsonb;
view_key text;
access_key text;
want_view boolean;
want_access boolean;
begin
if p_type = 'invite' then
view_key := 'view_invitees';
access_key := 'can_invite';
elsif p_type = 'members' then
view_key := 'view_members';
access_key := 'manage_members';
elsif p_type = 'reports' then
view_key := 'view_reports';
access_key := 'export_payroll';
elsif p_type = 'records' then
view_key := 'view_records';
access_key := 'edit_records';
elsif p_type = 'delete_records' then
view_key := 'view_records';
access_key := 'delete_records';
elsif p_type = 'branches' then
view_key := 'view_branches';
access_key := 'manage_branches';
elsif p_type = 'financial' then
view_key :=
'view_financial_settings';
access_key :=
'edit_financial_settings';
elsif p_type = 'access' then
view_key := 'view_access';
access_key := 'manage_access';
else
raise exception 'Not allowed';
end if;
select * into m
from public.memberships
where id = p_membership
and active;
if not found then
raise exception 'Not found';
end if;
if m.user_id = auth.uid()
or m.role = 'manager'
or exists (
select 1
from public.profiles p
where p.id = m.user_id
and coalesce(
p.platform_owner, false)
) then
raise exception 'Not allowed';
end if;
if not (
public.my_role(m.org_id) =
'manager'
or public.can_manage_access_member(
m.org_id, auth.uid())
) then
raise exception 'Not allowed';
end if;
if p_type in ('access', 'financial')
and public.my_role(m.org_id) <>
'manager'
then
raise exception 'Not allowed';
end if;
want_access :=
coalesce(p_access, false);
want_view := want_access
or coalesce(p_view, false);
defaults :=
public.role_perms_org(
m.org_id, m.role);
new_perms :=
coalesce(m.perms, '{}'::jsonb);
if want_view = coalesce(
(defaults ->> view_key)::boolean,
false)
then
new_perms := new_perms - view_key;
else
new_perms := new_perms ||
jsonb_build_object(
view_key, want_view);
end if;
if want_access = coalesce(
(defaults ->> access_key)::boolean,
false)
then
new_perms :=
new_perms - access_key;
else
new_perms := new_perms ||
jsonb_build_object(
access_key, want_access);
end if;
update public.memberships
set perms = nullif(
new_perms, '{}'::jsonb)
where id = p_membership;
return public.member_perms_org(
p_membership);
end;
$$;
revoke all on function
public.set_member_access_type(
uuid, text, boolean, boolean)
from public;
grant execute on function
public.set_member_access_type(
uuid, text, boolean, boolean)
to authenticated;
create or replace function
public.guard_member_permissions()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
k text;
begin
if auth.uid() is null then
return new;
end if;
foreach k in array array[
'view_access',
'manage_access',
'view_financial_settings',
'edit_financial_settings'
]
loop
if (
old.perms ->> k
is distinct from
new.perms ->> k
)
and (
public.is_owner()
or public.my_role(old.org_id) <>
'manager'
) then
raise exception 'not allowed';
end if;
end loop;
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
notify pgrst, 'reload schema';
commit;
