-- ورژن 2.50: محدوده بخش چک‌لیست چندانتخابی است، نه کومبوباکس
-- تک‌انتخابی (Davoud Dec 20 2026: «این هم گفته بودم که امکان
-- انتخاب داشته باشد مانند چک کومبو باکس یا چک لیست، اون اختیاری
-- رو هم از عنوان حذف کن»).
-- invitations.branch_ids holds every ticked بخش (null = همه
-- بخش‌ها); invitations.branch_id keeps the first one for older
-- readers. Memberships already store several rows in
-- membership_branches. Run once in Supabase SQL Editor;
-- idempotent.
begin;

-- Type-safe guard: live public.branches.id is uuid
-- (default gen_random_uuid()). This script seeds NO branch
-- row and never inserts an integer id such as
-- (1, 'شعبه اصلی'), which fails with ERROR 42804
-- (uuid vs integer). بخش‌ها are created by the organization
-- manager in the app, each with its own uuid.
do $$
declare
  v_type text;
begin
  select format_type(a.atttypid, a.atttypmod) into v_type
  from pg_attribute a
  join pg_class c on c.oid = a.attrelid
  join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relname = 'branches'
    and a.attname = 'id' and not a.attisdropped;
  if v_type is distinct from 'uuid' then
    raise exception
      'public.branches.id must be uuid, found %', coalesce(v_type, 'missing');
  end if;
end $$;

alter table public.invitations
  add column if not exists branch_id uuid
    references public.branches(id) on delete set null,
  add column if not exists branch_ids uuid[];

update public.invitations
set branch_ids = array[branch_id]
where branch_ids is null and branch_id is not null;

-- Save one person's بخش scope from the invitee edit form.
-- Target by membership (descendant/org member) or by invitee
-- link (direct invitee, pending or accepted). p_branches null
-- or empty = همه بخش‌ها. A branch-scoped caller may only set a
-- non-empty subset of their own بخش‌ها.
create or replace function public.set_member_branches(
  p_membership uuid, p_link uuid, p_branches uuid[])
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  m public.memberships%rowtype;
  l public.invitee_links%rowtype;
  v_org uuid;
  v_membership uuid;
  v_email text;
  v_ids uuid[];
begin
  select array_agg(distinct x) into v_ids
  from unnest(coalesce(p_branches, '{}'::uuid[])) x;
  if p_membership is not null then
    if not public.can_manage_descendant(p_membership) then
      raise exception 'Not allowed';
    end if;
    select * into m from public.memberships
    where id = p_membership;
    v_org := m.org_id; v_membership := m.id;
    select coalesce(
      (select e.email from public.user_emails e
       where e.user_id = m.user_id
       order by e.is_primary desc limit 1),
      (select u.email from auth.users u where u.id = m.user_id), '')
    into v_email;
  else
    select * into l from public.invitee_links
    where id = p_link and inviter_id = auth.uid();
    if not found then raise exception 'Not found'; end if;
    if l.invitee_id = auth.uid() then
      raise exception 'Not allowed';
    end if;
    v_org := l.org_id; v_email := l.email;
    select id into v_membership from public.memberships
    where user_id = l.invitee_id and org_id = l.org_id
    limit 1;
  end if;
  if v_org is null then raise exception 'Not found'; end if;
  if v_ids is not null and exists (
    select 1 from unnest(v_ids) x
    where not exists (select 1 from public.branches b
                      where b.id = x and b.org_id = v_org)) then
    raise exception 'Bad branch';
  end if;
  -- Enforced scope: a branch-scoped caller stays inside their
  -- own بخش‌ها and cannot grant همه بخش‌ها.
  if not public.is_owner()
     and coalesce(public.my_role(v_org), '') <> 'manager'
     and exists (select 1 from public.memberships me
                 where me.org_id = v_org
                   and me.user_id = auth.uid()
                   and me.active and me.scope = 'branch') then
    if v_ids is null or exists (
      select 1 from unnest(v_ids) x
      where not exists (
        select 1 from public.memberships me
        join public.membership_branches mb
          on mb.membership_id = me.id
        where me.org_id = v_org and me.user_id = auth.uid()
          and me.active and mb.branch_id = x)) then
      raise exception 'Not allowed';
    end if;
  end if;
  if v_membership is not null then
    delete from public.membership_branches
    where membership_id = v_membership;
    if v_ids is not null then
      insert into public.membership_branches
        (membership_id, branch_id)
      select v_membership, x from unnest(v_ids) x
      on conflict do nothing;
    end if;
    update public.memberships
    set scope = case
      when role in ('manager', 'sales_manager', 'accountant')
        then 'all'
      when v_ids is not null then 'branch'
      else 'self' end
    where id = v_membership;
  end if;
  update public.invitations
  set branch_ids = v_ids,
      branch_id = case when v_ids is not null
        then v_ids[1] end
  where org_id = v_org and status = 'pending'
    and lower(email::text) = lower(v_email)
    and (p_link is null or invited_by = auth.uid());
end;
$$;
revoke all on function public.set_member_branches(uuid, uuid, uuid[])
  from public;
grant execute on function public.set_member_branches(uuid, uuid, uuid[])
  to authenticated;

-- Invitation policy (role-hierarchy.sql) with multi-بخش scope:
-- a branch-scoped inviter's ticked بخش‌ها must all be their own.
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
    and public.can_invite_member(org_id, auth.uid())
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
    and public.can_invite_member(org_id, auth.uid())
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
      or (
        coalesce(cardinality(branch_ids), 0) > 0
        and not exists (
          select 1 from unnest(branch_ids) x
          where not exists (
            select 1
            from public.memberships m
            join public.membership_branches mb
              on mb.membership_id = m.id
            where m.org_id = org_id and m.user_id = auth.uid()
              and m.active and mb.branch_id = x)
        )
      )
    )
  )
);

-- Member/invitee lists now return every بخش id, not only first.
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
  branch_ids uuid[],
  membership_org_id uuid,
  can_invite_override boolean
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
    (select array_agg(mb.branch_id order by b.name)
     from public.membership_branches mb
     join public.branches b on b.id = mb.branch_id
     where mb.membership_id = m.id),
    m.org_id,
    case when jsonb_typeof(m.perms -> 'can_invite') = 'boolean'
      then (m.perms ->> 'can_invite')::boolean end
  from public.memberships m
  join visible v on v.id = m.id
  left join public.profiles pr on pr.id = m.user_id
  left join public.profiles ip on ip.id = m.invited_by
  where m.org_id = p_org and m.active
  order by public.role_rank(m.role), 3, 4;
$$;
revoke all on function public.org_members_below(uuid) from public;
grant execute on function public.org_members_below(uuid) to authenticated;

drop function if exists public.my_all_invitees();
create function public.my_all_invitees()
returns table (
  id uuid, user_id uuid, email text, first_name text,
  last_name text, display_name text, invitee_name text,
  role text, status text, blocked boolean, org_names text,
  last_org_name text, membership_id uuid, membership_org_id uuid,
  branch_id uuid, branch_ids uuid[], pending_count bigint,
  can_invite_override boolean)
as $$
begin
  perform public.claim_my_invitee_links();
  return query
  select l.id, l.invitee_id,
    coalesce((select e.email::text from public.user_emails e
      where e.user_id = l.invitee_id
      order by e.is_primary desc limit 1), u.email, l.email),
    coalesce(p.first_name, ''), coalesce(p.last_name, ''),
    coalesce(p.display_name, ''), l.invitee_name,
    coalesce((select m.role from public.memberships m
      where m.user_id = l.invitee_id and m.org_id = l.org_id
      limit 1), l.role),
    case when l.invitee_id is not null or l.status = 'accepted'
      then 'accepted' else 'pending' end,
    coalesce(p.blocked, false),
    coalesce((select string_agg(distinct o.name, ', ')
      from public.memberships m
      join public.organizations o on o.id = m.org_id
      where m.user_id = l.invitee_id), ''),
    l.org_name,
    (select m.id from public.memberships m
      where m.user_id = l.invitee_id and m.org_id = l.org_id
      limit 1),
    l.org_id,
    (select mb.branch_id from public.memberships m
      join public.membership_branches mb
        on mb.membership_id = m.id
      where m.user_id = l.invitee_id and m.org_id = l.org_id
      limit 1),
    coalesce(
      (select array_agg(mb.branch_id order by b.name)
       from public.memberships m
       join public.membership_branches mb
         on mb.membership_id = m.id
       join public.branches b on b.id = mb.branch_id
       where m.user_id = l.invitee_id and m.org_id = l.org_id),
      (select coalesce(i.branch_ids,
              case when i.branch_id is not null
                then array[i.branch_id] end)
       from public.invitations i
       where i.invited_by = auth.uid() and i.org_id = l.org_id
         and lower(i.email::text) = lower(l.email)
         and i.status = 'pending'
       order by i.expires_at desc limit 1)),
    (select count(*) from public.invitations i
      where i.invited_by = auth.uid() and i.org_id = l.org_id
        and lower(i.email::text) = lower(l.email)
        and i.status = 'pending'),
    coalesce(
      (select case when jsonb_typeof(m.perms -> 'can_invite') = 'boolean'
        then (m.perms ->> 'can_invite')::boolean end
       from public.memberships m
       where m.user_id = l.invitee_id and m.org_id = l.org_id
       limit 1),
      (select case when jsonb_typeof(i.perms -> 'can_invite') = 'boolean'
        then (i.perms ->> 'can_invite')::boolean end
       from public.invitations i
       where i.invited_by = auth.uid() and i.org_id = l.org_id
         and lower(i.email::text) = lower(l.email)
         and i.status = 'pending'
       order by i.expires_at desc limit 1))
  from public.invitee_links l
  left join public.profiles p on p.id = l.invitee_id
  left join auth.users u on u.id = l.invitee_id
  where l.inviter_id = auth.uid()
    and l.invitee_id is distinct from auth.uid()
    and lower(l.email) <> lower(coalesce(auth.jwt() ->> 'email', ''))
    and (l.status in ('pending', 'accepted')
         or l.invitee_id is not null)
    and (l.org_id is null or public.is_owner()
         or exists (select 1 from public.memberships me
           where me.user_id = auth.uid() and me.org_id = l.org_id
             and me.active))
  order by lower(coalesce(p.display_name, l.invitee_name, l.email));
end;
$$ language plpgsql security definer set search_path = public;
grant execute on function public.my_all_invitees() to authenticated;

-- Accepting lands every ticked بخش on the membership.
do $$
begin
  if exists (select 1 from pg_proc
             where proname = 'is_org_blocked') then
    execute $fn$
    create or replace function public.accept_invitation(
      p_invitation uuid)
    returns uuid as $body$
    declare
      inv public.invitations%rowtype;
      mid uuid;
      my_email text;
      v_ids uuid[];
    begin
      my_email := lower(coalesce(auth.jwt() ->> 'email', ''));
      select * into inv from public.invitations
      where id = p_invitation for update;
      if not found or inv.status <> 'pending'
         or inv.expires_at <= now()
         or public.is_org_blocked(inv.org_id)
         or lower(inv.email::text) <> my_email then
        raise exception 'Unavailable';
      end if;
      v_ids := coalesce(inv.branch_ids,
        case when inv.branch_id is not null
          then array[inv.branch_id] end);
      insert into public.profiles (id, display_name)
      values (auth.uid(), '') on conflict (id) do nothing;
      if inv.role = 'manager' then
        update public.memberships m
        set role = 'assistant_manager', scope = 'all'
        where m.org_id = inv.org_id and m.role = 'manager'
          and m.user_id <> auth.uid()
          and not exists (select 1 from public.profiles p
            where p.id = m.user_id and p.platform_owner);
        update public.organizations
        set manager_id = auth.uid() where id = inv.org_id;
      end if;
      insert into public.memberships (
        org_id, user_id, role, scope, active, status, invited_by,
        invited_by_email, supervisor_id, perms)
      values (inv.org_id, auth.uid(), inv.role,
        case when inv.role in
            ('manager', 'sales_manager', 'accountant') then 'all'
          when v_ids is not null then 'branch'
          else 'self' end,
        true, 'active', inv.invited_by,
        coalesce(inv.invited_by_email, ''),
        case when inv.role = 'manager' then null
          else inv.invited_by end,
        inv.perms)
      on conflict (org_id, user_id) do update
        set role = excluded.role, scope = excluded.scope,
          active = true, status = 'active',
          invited_by = excluded.invited_by,
          invited_by_email = excluded.invited_by_email,
          supervisor_id = excluded.supervisor_id,
          perms = excluded.perms
      returning id into mid;
      delete from public.membership_branches
      where membership_id = mid;
      if v_ids is not null then
        insert into public.membership_branches
          (membership_id, branch_id)
        select mid, x from unnest(v_ids) x
        on conflict do nothing;
      end if;
      update public.invitations set status = 'accepted'
      where id = inv.id;
      perform public.claim_my_invitee_links();
      return inv.org_id;
    end;
    $body$ language plpgsql security definer
      set search_path = public;
    $fn$;
    execute 'grant execute on function '
      || 'public.accept_invitation(uuid) to authenticated';
  end if;
end $$;

commit;
