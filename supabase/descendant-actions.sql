-- ورژن 2.41: مدیر بالایی همه‌ی زیرمجموعه‌ها را می‌بیند و روی
-- آن‌ها ویرایش، حذف، بلاک و ارسال دعوتنامه دارد (Davoud Dec 20
-- 2026: «اگر الینا هم مریم را دعوت کرده مدیر کل مریم را هم
-- ببیند و امکان ویرایش حذف و دعوت را داشته باشد»).
-- Ancestors recursively, plus organization manager and program
-- manager. Never self, never the platform owner; a manager target
-- only by the program manager. Run once; idempotent.
begin;

alter table public.memberships
  add column if not exists invited_by uuid
  references public.profiles(id) on delete set null;
alter table public.memberships
  add column if not exists invited_by_email text not null default '';
alter table public.memberships
  add column if not exists status text not null default 'active';
alter table public.profiles
  add column if not exists blocked boolean not null default false;
alter table public.profiles
  add column if not exists first_name text not null default '';
alter table public.profiles
  add column if not exists last_name text not null default '';

-- Is the caller an ancestor of p_user in p_org, following
-- invited_by / invited_by_email up the chain?
create or replace function public.is_ancestor_of(
  p_org uuid, p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  with recursive me as (
    select auth.uid() as uid,
           lower(coalesce(
             (select e.email from public.user_emails e
              where e.user_id = auth.uid()
              order by e.is_primary desc limit 1),
             (select u.email from auth.users u
              where u.id = auth.uid()), '')) as email
  ),
  up as (
    select m.invited_by as uid,
           lower(coalesce(m.invited_by_email, '')) as email
    from public.memberships m
    where m.org_id = p_org and m.user_id = p_user
    union
    select p.invited_by, lower(coalesce(p.invited_by_email, ''))
    from public.memberships p
    join up on p.org_id = p_org
      and (p.user_id = up.uid
           or (up.email <> '' and exists (
             select 1 from public.user_emails e
             where e.user_id = p.user_id
               and lower(e.email) = up.email)))
  )
  select exists (
    select 1 from up, me
    where up.uid = me.uid
       or (me.email <> '' and up.email = me.email));
$$;
revoke all on function public.is_ancestor_of(uuid, uuid) from public;
grant execute on function public.is_ancestor_of(uuid, uuid)
  to authenticated;

-- Permission for one target membership in its organization.
create or replace function public.can_manage_descendant(
  p_membership uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.memberships m
    where m.id = p_membership
      and m.user_id <> auth.uid()
      and not exists (select 1 from public.profiles p
                      where p.id = m.user_id and p.platform_owner)
      and (public.is_owner()
           or (m.role <> 'manager'
               and (public.my_role(m.org_id) = 'manager'
                    or public.is_ancestor_of(m.org_id, m.user_id)))));
$$;
revoke all on function public.can_manage_descendant(uuid) from public;
grant execute on function public.can_manage_descendant(uuid)
  to authenticated;

-- Members below, now with the fields the action buttons need:
-- first/last name, blocked, branch, membership and org ids.
drop function if exists public.org_members_below(uuid);
create function public.org_members_below(p_org uuid)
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
  membership_org_id uuid
)
language sql
stable
security definer
set search_path = public
as $$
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
      and m.user_id <> me.uid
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
    coalesce(m.status, 'active'),
    coalesce(pr.first_name, ''),
    coalesce(pr.last_name, ''),
    coalesce(pr.blocked, false),
    (select mb.branch_id from public.membership_branches mb
     where mb.membership_id = m.id limit 1),
    m.org_id
  from public.memberships m
  join visible v on v.id = m.id
  left join public.profiles pr on pr.id = m.user_id
  left join public.profiles ip on ip.id = m.invited_by
  where m.org_id = p_org and m.active
  order by public.role_rank(m.role), 3, 4;
$$;
revoke all on function public.org_members_below(uuid) from public;
grant execute on function public.org_members_below(uuid) to authenticated;

-- ویرایش a descendant: name/email + role/بخش in this organization.
create or replace function public.update_descendant_member(
  p_membership uuid, p_first_name text, p_last_name text,
  p_email text, p_role text, p_branch uuid, p_branch_set boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare m public.memberships%rowtype;
begin
  if not public.can_manage_descendant(p_membership) then
    raise exception 'Not allowed';
  end if;
  select * into m from public.memberships where id = p_membership;
  if p_role = 'manager' and not public.is_owner() then
    raise exception 'Not allowed';
  end if;
  insert into public.profiles (id, first_name, last_name, display_name)
  values (m.user_id, coalesce(p_first_name, ''),
          coalesce(p_last_name, ''),
          trim(coalesce(p_first_name, '') || ' ' ||
               coalesce(p_last_name, '')))
  on conflict (id) do update
  set first_name = excluded.first_name,
      last_name = excluded.last_name,
      display_name = excluded.display_name;
  update public.profiles
  set first_name = coalesce(p_first_name, ''),
      last_name = coalesce(p_last_name, ''),
      display_name = trim(coalesce(p_first_name, '') || ' ' ||
                          coalesce(p_last_name, ''))
  where id = m.user_id;
  if coalesce(btrim(p_email), '') <> '' then
    update public.user_emails set is_primary = false
    where user_id = m.user_id
      and email <> lower(btrim(p_email))::citext;
    insert into public.user_emails (user_id, email, is_primary)
    values (m.user_id, lower(btrim(p_email))::citext, true)
    on conflict (email) do update set is_primary = true;
  end if;
  update public.memberships
  set role = coalesce(p_role, role),
      scope = case
        when coalesce(p_role, role) in
             ('manager', 'sales_manager', 'accountant') then 'all'
        when p_branch is not null then 'branch'
        else scope end
  where id = p_membership;
  if p_branch_set then
    delete from public.membership_branches
    where membership_id = p_membership;
    if p_branch is not null then
      insert into public.membership_branches (membership_id, branch_id)
      values (p_membership, p_branch) on conflict do nothing;
    end if;
  end if;
end;
$$;
revoke all on function public.update_descendant_member(
  uuid, text, text, text, text, uuid, boolean) from public;
grant execute on function public.update_descendant_member(
  uuid, text, text, text, text, uuid, boolean) to authenticated;

-- حذف a descendant: whole user account, like direct invitees.
-- His own invitee links survive by email+org key.
create or replace function public.delete_descendant_user(
  p_membership uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare m public.memberships%rowtype;
begin
  if not public.can_manage_descendant(p_membership) then
    raise exception 'Not allowed';
  end if;
  select * into m from public.memberships where id = p_membership;
  delete from public.invitee_links
  where invitee_id = m.user_id and org_id = m.org_id;
  delete from auth.users where id = m.user_id;
  delete from public.profiles where id = m.user_id;
end;
$$;
revoke all on function public.delete_descendant_user(uuid) from public;
grant execute on function public.delete_descendant_user(uuid)
  to authenticated;

-- بلاک / رفع بلاک a descendant: account-level.
create or replace function public.set_descendant_blocked(
  p_membership uuid, p_blocked boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare m public.memberships%rowtype;
begin
  if not public.can_manage_descendant(p_membership) then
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

-- The descendant's organizations, each removable on its own.
create or replace function public.descendant_member_orgs(
  p_membership uuid)
returns table (
  membership_id uuid, org_id uuid, org_name text,
  role text, status text)
language sql
stable
security definer
set search_path = public
as $$
  select m.id, m.org_id, o.name, m.role,
         coalesce(m.status, 'active')
  from public.memberships m
  join public.organizations o on o.id = m.org_id
  where public.can_manage_descendant(p_membership)
    and m.user_id = (select user_id from public.memberships
                     where id = p_membership)
  order by o.name;
$$;
revoke all on function public.descendant_member_orgs(uuid) from public;
grant execute on function public.descendant_member_orgs(uuid)
  to authenticated;

create or replace function public.remove_descendant_org(
  p_membership uuid, p_target_membership uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.can_manage_descendant(p_membership) then
    raise exception 'Not allowed';
  end if;
  delete from public.memberships
  where id = p_target_membership
    and user_id = (select user_id from public.memberships
                   where id = p_membership);
end;
$$;
revoke all on function public.remove_descendant_org(uuid, uuid)
  from public;
grant execute on function public.remove_descendant_org(uuid, uuid)
  to authenticated;

commit;
