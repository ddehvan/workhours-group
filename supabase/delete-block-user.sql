-- ورژن 2.23: حذف کامل کاربر، بلاک حساب، حذف جداگانه‌ی عضویت مجموعه‌ها
-- Davoud Dec 20 2026: «وقتی دعوت کننده دعوت شونده را حذف میکند کلا کاربر
-- حذف شود نه اینکه مجموعه اش حذف شود. و وقتی بلاک میشود نتواند ورود کند
-- و پیغام دریافت کند. و در ضمن بتوان جداگانه مجموعه هایش را حذف کرد»
-- Run once in Supabase SQL Editor (project workhours-group). Idempotent:
-- safe to run again.
--
-- Rules enforced here, server-side:
-- * Only the platform owner (the inviter), only for a person he invited
--   (membership invited_by = him, or the organization manager, who is
--   always his invitee), never himself, never another platform owner.
-- * delete_my_invitee removes the WHOLE account: auth user, profile,
--   emails, every membership, records and rates.
-- * set_my_invitee_blocked blocks the whole account: the person cannot
--   enter the app (my_blocked() is checked on sign-in/session load and
--   the app signs them out with a message). Unblock restores access.
-- * remove_my_invitee_org deletes ONE organization membership only;
--   the account and other organizations stay.
begin;

alter table public.profiles
  add column if not exists blocked boolean not null default false;
alter table public.profiles
  add column if not exists blocked_at timestamptz;
alter table public.profiles
  add column if not exists blocked_by uuid references public.profiles(id);

-- Shared guard: resolve the anchor membership to the invitee's user id.
create or replace function public.my_invitee_user(p_membership uuid)
returns uuid
as $$
declare
  m public.memberships%rowtype;
begin
  if not public.is_owner() then
    raise exception 'Only the platform manager can do this';
  end if;
  select * into m from public.memberships where id = p_membership;
  if not found then
    raise exception 'Membership not found';
  end if;
  if m.user_id = auth.uid() then
    raise exception 'You cannot do this to yourself';
  end if;
  if not (m.invited_by = auth.uid() or m.role = 'manager') then
    raise exception 'Not your invitee';
  end if;
  if exists (select 1 from public.profiles p
             where p.id = m.user_id and p.platform_owner) then
    raise exception 'Cannot do this to the platform manager';
  end if;
  return m.user_id;
end;
$$
language plpgsql
security definer
set search_path = public;
revoke all on function public.my_invitee_user(uuid) from public, anon, authenticated;

-- 1) Delete the whole user account.
create or replace function public.delete_my_invitee(p_membership uuid)
returns void
as $$
declare
  v_user uuid := public.my_invitee_user(p_membership);
begin
  -- Rows that reference the profile without ON DELETE CASCADE.
  update public.organizations set manager_id = null where manager_id = v_user;
  update public.organizations set created_by = null where created_by = v_user;
  update public.memberships set supervisor_id = null where supervisor_id = v_user;
  update public.memberships set invited_by = null where invited_by = v_user;
  update public.invitations set invited_by = null where invited_by = v_user;
  update public.rates set changed_by = null where changed_by = v_user;
  update public.closed_months set closed_by = null where closed_by = v_user;
  update public.organizations set blocked_by = null where blocked_by = v_user;
  update public.profiles set blocked_by = null where blocked_by = v_user;
  delete from public.records where user_id = v_user;
  delete from public.rates where user_id = v_user;
  -- Auth user deletion cascades to profile, user_emails, memberships
  -- and membership_branches. Login becomes impossible.
  delete from auth.users where id = v_user;
  delete from public.profiles where id = v_user;
end;
$$
language plpgsql
security definer
set search_path = public;
grant execute on function public.delete_my_invitee(uuid) to authenticated;

-- 2) Block / unblock the whole account.
create or replace function public.set_my_invitee_blocked(
  p_membership uuid,
  p_blocked boolean
)
returns void
as $$
declare
  v_user uuid := public.my_invitee_user(p_membership);
begin
  update public.profiles
  set blocked = p_blocked,
      blocked_at = case when p_blocked then now() else null end,
      blocked_by = case when p_blocked then auth.uid() else null end
  where id = v_user;
  -- Keep membership status in step so RLS (keyed on active) also cuts
  -- access everywhere while blocked, and restores it on unblock.
  update public.memberships
  set status = case when p_blocked then 'blocked' else 'active' end,
      active = not p_blocked
  where user_id = v_user;
end;
$$
language plpgsql
security definer
set search_path = public;
grant execute on function public.set_my_invitee_blocked(uuid, boolean) to authenticated;

-- Checked by the app on sign-in and on session load. A legacy
-- membership-level block also counts, so old blocks keep working.
create or replace function public.my_blocked()
returns boolean
as $$
  select coalesce((select blocked from public.profiles where id = auth.uid()), false)
      or exists (select 1 from public.memberships
                 where user_id = auth.uid() and status = 'blocked');
$$
language sql
stable
security definer
set search_path = public;
grant execute on function public.my_blocked() to authenticated;

-- 3) The invitee's organizations, for per-organization removal.
create or replace function public.my_invitee_orgs(p_membership uuid)
returns table (membership_id uuid, org_id uuid, org_name text,
               role text, status text)
as $$
declare
  v_user uuid := public.my_invitee_user(p_membership);
begin
  return query
  select m.id, o.id, o.name, m.role, m.status
  from public.memberships m
  join public.organizations o on o.id = m.org_id
  where m.user_id = v_user
  order by o.name;
end;
$$
language plpgsql
security definer
set search_path = public;
grant execute on function public.my_invitee_orgs(uuid) to authenticated;

-- Delete ONE organization membership of the invitee. The anchor proves
-- the person is the caller's invitee; the target must be that same
-- person's membership. Account and other organizations stay.
create or replace function public.remove_my_invitee_org(
  p_membership uuid,
  p_target_membership uuid
)
returns void
as $$
declare
  v_user uuid := public.my_invitee_user(p_membership);
  t public.memberships%rowtype;
begin
  select * into t from public.memberships where id = p_target_membership;
  if not found or t.user_id <> v_user then
    raise exception 'Membership not found for this invitee';
  end if;
  if t.role = 'manager' then
    update public.organizations set manager_id = null
    where id = t.org_id and manager_id = v_user;
  end if;
  delete from public.memberships where id = t.id;
end;
$$
language plpgsql
security definer
set search_path = public;
grant execute on function public.remove_my_invitee_org(uuid, uuid) to authenticated;

commit;
