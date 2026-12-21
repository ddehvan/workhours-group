-- ورژن 2.43: دسترسی‌ها در صفحه‌ی ویرایش و دعوت کاربر دعوت‌شده
-- هم هستند (Davoud Dec 20 2026: «این دسترسی ها ... باید در صفحه
-- ویرایش و دعوت کاربر دعوت شده باشند هم باشند و پیش فرض از
-- تنظیمات و نسبت به نقش بردارد ولی دعوت کننده هم بتواند برای
-- شخص خاصی استثنا قائل شود»).
-- Per-person exception: memberships.perms.can_invite true/false;
-- absent/null = organization settings default for the role
-- (organizations.payroll_rules.inviteRoles). The exception chosen
-- in the invitation form travels on invitations.perms and lands
-- on the membership at accept. مدیر مجموعه/مدیر برنامه always
-- can invite. Run once in Supabase SQL Editor; idempotent.
begin;

alter table public.memberships
  add column if not exists perms jsonb;
alter table public.invitations
  add column if not exists perms jsonb;

-- Effective invite permission of one member: exception first,
-- then the role default from organization settings.
create or replace function public.can_invite_member(
  p_org uuid, p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((
    select case
      when m.role = 'manager' then true
      when jsonb_typeof(m.perms -> 'can_invite') = 'boolean'
        then (m.perms ->> 'can_invite')::boolean
      else public.can_invite_role(p_org, m.role)
    end
    from public.memberships m
    where m.org_id = p_org and m.user_id = p_user and m.active
    limit 1), false);
$$;
revoke all on function public.can_invite_member(uuid, uuid) from public;
grant execute on function public.can_invite_member(uuid, uuid)
  to authenticated;

-- Set/clear one person's exception from the edit form. Target by
-- membership (descendant/org member) or by invitee link (direct
-- invitee, pending or accepted). p_can_invite null = back to the
-- organization settings default for the role.
create or replace function public.set_member_can_invite(
  p_membership uuid, p_link uuid, p_can_invite boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  m public.memberships%rowtype;
  l public.invitee_links%rowtype;
  new_perms jsonb;
begin
  if p_membership is not null then
    if not public.can_manage_descendant(p_membership) then
      raise exception 'Not allowed';
    end if;
    select * into m from public.memberships where id = p_membership;
    new_perms := case when p_can_invite is null
      then coalesce(m.perms, '{}'::jsonb) - 'can_invite'
      else coalesce(m.perms, '{}'::jsonb)
           || jsonb_build_object('can_invite', p_can_invite) end;
    update public.memberships
    set perms = nullif(new_perms, '{}'::jsonb)
    where id = p_membership;
    return;
  end if;
  select * into l from public.invitee_links
  where id = p_link and inviter_id = auth.uid();
  if not found then raise exception 'Not found'; end if;
  if l.invitee_id = auth.uid() then
    raise exception 'Not allowed';
  end if;
  -- Pending invitation carries the exception until accept.
  update public.invitations
  set perms = case when p_can_invite is null
        then nullif(coalesce(perms, '{}'::jsonb) - 'can_invite',
                    '{}'::jsonb)
        else coalesce(perms, '{}'::jsonb)
             || jsonb_build_object('can_invite', p_can_invite) end
  where invited_by = auth.uid() and org_id = l.org_id
    and lower(email::text) = lower(l.email)
    and status = 'pending';
  if l.invitee_id is not null and l.org_id is not null then
    update public.memberships
    set perms = case when p_can_invite is null
          then nullif(coalesce(perms, '{}'::jsonb) - 'can_invite',
                      '{}'::jsonb)
          else coalesce(perms, '{}'::jsonb)
               || jsonb_build_object('can_invite', p_can_invite) end
    where user_id = l.invitee_id and org_id = l.org_id;
  end if;
end;
$$;
revoke all on function public.set_member_can_invite(uuid, uuid, boolean)
  from public;
grant execute on function public.set_member_can_invite(uuid, uuid, boolean)
  to authenticated;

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
    and role not in ('manager', 'accountant')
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
    and role not in ('manager', 'accountant')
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
                   and public.can_invite_member(m.org_id, m.user_id))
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
  branch_id uuid, pending_count bigint,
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
          when inv.branch_id is not null then 'branch'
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
      if inv.branch_id is not null then
        insert into public.membership_branches
          (membership_id, branch_id)
        values (mid, inv.branch_id) on conflict do nothing;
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
