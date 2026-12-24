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
