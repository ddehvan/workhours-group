-- Version 4.96: in Invitations, organization members are shown
-- only to a current user with member-management access, and only
-- for remove-from-organization, edit-invitation and block.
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
    and m.user_id <> auth.uid()
    and ((public.is_owner()
           and m.role in ('manager', 'assistant_manager')
           and (m.invited_by = auth.uid()
                or lower(coalesce(m.invited_by_email, '')) =
                   lower(coalesce((select u.email from auth.users u
                                   where u.id = auth.uid()), ''))))
         or public.can_manage_org_members(p_org))
    and not coalesce(pr.platform_owner, false)
  order by public.role_rank(m.role), 3, 4;
$$;
revoke all on function public.invite_org_members(uuid)
  from public;
grant execute on function public.invite_org_members(uuid)
  to authenticated;

notify pgrst, 'reload schema';
commit;
