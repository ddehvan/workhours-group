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

-- ورژن 4.26: only one مدیر مجموعه per organization.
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
    update public.memberships
       set role = 'assistant_manager', scope = 'all'
     where org_id = new.org_id
       and role = 'manager'
       and id <> new.id;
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

commit;
