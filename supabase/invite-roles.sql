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
