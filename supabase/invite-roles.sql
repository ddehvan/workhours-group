-- ورژن 2.40: مدیر مجموعه تعریف می‌کند چه نقش‌هایی امکان دعوت دارند
-- (Davoud Dec 20 2026: «چه کسی تعریف میکند که چه کسانی امکان دعوت
-- دارند؟» «بله همین را میخواهم»).
-- Settings checkboxes per role are stored per organization in
-- organizations.payroll_rules.inviteRoles, e.g.
-- {"sales_manager":true,"store_manager":false,...}.
-- Default when a key is absent: مدیر فروش on, others off.
-- مدیر مجموعه and مدیر برنامه always can invite.
-- An inviter can only invite roles below their own. Hierarchy
-- (ورژن 2.46): manager > assistant_manager (معاون) > sales_manager
-- > store_manager > supervisor > accountant > employee.
-- Branch-scoped members
-- invite only into their own بخش‌ها.
-- Run once in Supabase SQL Editor; idempotent.
begin;

create or replace function public.role_rank(p_role text)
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
    when 'employee' then 6
    else 99
  end;
$$;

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
      (select (o.payroll_rules -> 'inviteRoles' ->> p_role)::boolean
       from public.organizations o where o.id = p_org),
      p_role = 'sales_manager')
  end;
$$;
revoke all on function public.can_invite_role(uuid, text) from public;
grant execute on function public.can_invite_role(uuid, text) to authenticated;

-- Organization manager (and program manager) save the checkboxes:
-- they update organizations.payroll_rules.
drop policy if exists orgs_manager_update on public.organizations;
create policy orgs_manager_update on public.organizations
for update
using (public.is_owner() or public.my_role(id) = 'manager')
with check (public.is_owner() or public.my_role(id) = 'manager');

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
    and public.can_invite_role(org_id, public.my_role(org_id))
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
    and public.can_invite_role(org_id, public.my_role(org_id))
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
      or exists (
        select 1
        from public.memberships m
        join public.membership_branches mb on mb.membership_id = m.id
        where m.org_id = org_id and m.user_id = auth.uid()
          and m.active and mb.branch_id = branch_id
      )
    )
  )
);

-- Email tick check (ورژن 2.38) answers anyone whose role may invite
-- in at least one of their organizations.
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
                   and public.can_invite_role(m.org_id, m.role))
    then
      exists (select 1 from auth.users u where lower(u.email) = lower(p_email))
      or exists (select 1 from public.user_emails e where lower(e.email) = lower(p_email))
      or exists (
        select 1
        from public.memberships m
        join public.user_emails e on e.user_id = m.user_id
        where lower(e.email) = lower(p_email)
      )
    else false
  end;
$$;
revoke all on function public.email_has_account(text) from public;
grant execute on function public.email_has_account(text) to authenticated;


-- ورژن 2.40: مدیر بالایی افراد زیری را با دعوت‌کننده‌شان می‌بیند.
-- هر کس دعوت‌شده‌های خودش و زیرمجموعه‌ی آن‌ها را می‌بیند؛
-- مدیر مجموعه و مدیر برنامه همه را. Name, email, role, بخش‌ها
-- and who invited each member.
alter table public.memberships
  add column if not exists invited_by uuid
  references public.profiles(id) on delete set null;
alter table public.memberships
  add column if not exists status text not null default 'active';
alter table public.memberships
  add column if not exists invited_by_email text not null default '';

create or replace function public.org_members_below(p_org uuid)
returns table (
  membership_id uuid,
  user_id uuid,
  name text,
  email text,
  role text,
  branch_names text,
  inviter_name text,
  inviter_email text,
  status text
)
language sql
stable
security definer
set search_path = public
as $$
  -- ورژن 2.40 (Davoud example): مدیر کل invites مدیر فروش and
  -- حسابدار; مدیر فروش invites Elina; حسابدار invites Arsham.
  -- حسابدار sees only Arsham, مدیر فروش only Elina, مدیر کل sees
  -- مدیر فروش، حسابدار، Elina، Arsham, each with inviter shown.
  -- So: own invitees + their descendants recursively; peers do
  -- not see each other's children. Manager/owner see everyone.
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
    coalesce(m.status, 'active')
  from public.memberships m
  join visible v on v.id = m.id
  left join public.profiles pr on pr.id = m.user_id
  left join public.profiles ip on ip.id = m.invited_by
  where m.org_id = p_org and m.active
  order by public.role_rank(m.role), 3, 4;
$$;
revoke all on function public.org_members_below(uuid) from public;
grant execute on function public.org_members_below(uuid) to authenticated;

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
