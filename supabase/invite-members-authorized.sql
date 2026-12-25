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


notify pgrst, 'reload schema';
commit;
