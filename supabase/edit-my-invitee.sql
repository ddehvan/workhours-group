-- ورژن 2.19: ویرایش دعوت‌شده‌ی مدیر برنامه (نام، ایمیل، نقش، بخش)
-- Davoud Dec 20 2026: «جنسیت لازم نیست و ایمیل لازم است نه شماره تلفن»
-- Run once in Supabase SQL Editor (project workhours-group). Replaces
-- the ورژن 2.18 version of this file; safe to run again.
-- Only the platform owner, only for a member he invited (or the
-- organization manager, who is always his invitee), never himself.
--
-- Where the edited email goes: public.user_emails, as that person's
-- primary email. That is the email the app shows in «کسانی که من دعوت
-- کرده‌ام». It does NOT change the login email in auth.users: the
-- person still signs in with the email their account was created
-- with. Changing a login email needs the account holder / Supabase
-- Auth admin flow, not this RPC.
drop function if exists public.update_my_invitee(uuid,text,text,text,text,text,uuid);
create or replace function public.update_my_invitee(
  p_membership uuid,
  p_first_name text,
  p_last_name text,
  p_email text,
  p_role text,
  p_branch uuid
)
returns void
as $$
declare
  m public.memberships%rowtype;
  v_email text := lower(btrim(coalesce(p_email,'')));
begin
  if not public.is_owner() then
    raise exception 'Only the platform manager can edit invitees';
  end if;
  select * into m from public.memberships where id = p_membership;
  if not found then
    raise exception 'Membership not found';
  end if;
  if m.user_id = auth.uid() then
    raise exception 'You cannot edit yourself here';
  end if;
  if not (m.invited_by = auth.uid() or m.role = 'manager') then
    raise exception 'Not your invitee';
  end if;
  if p_role not in ('manager','sales_manager','accountant','store_manager','supervisor','assistant_manager','employee') then
    raise exception 'Bad role';
  end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Bad email';
  end if;
  if exists (
    select 1 from public.user_emails e
    where e.email = v_email::citext and e.user_id <> m.user_id
  ) then
    raise exception 'Email belongs to another user';
  end if;
  if p_branch is not null and not exists (
    select 1 from public.branches b where b.id = p_branch and b.org_id = m.org_id
  ) then
    raise exception 'Branch is not in this organization';
  end if;

  insert into public.profiles (id, first_name, last_name, display_name)
  values (m.user_id, coalesce(p_first_name,''), coalesce(p_last_name,''),
          btrim(coalesce(p_first_name,'') || ' ' || coalesce(p_last_name,'')))
  on conflict (id) do update
  set first_name = excluded.first_name,
      last_name = excluded.last_name,
      display_name = excluded.display_name;

  update public.user_emails set is_primary = false
  where user_id = m.user_id and email <> v_email::citext;
  insert into public.user_emails (user_id, email, is_primary)
  values (m.user_id, v_email::citext, true)
  on conflict (email) do update set is_primary = true;

  update public.memberships
  set role = p_role,
      scope = case
        when p_role in ('manager','sales_manager','accountant') then 'all'
        when p_branch is not null then 'branch'
        else 'self' end
  where id = m.id;

  delete from public.membership_branches where membership_id = m.id;
  if p_branch is not null then
    insert into public.membership_branches (membership_id, branch_id)
    values (m.id, p_branch)
    on conflict do nothing;
  end if;

  if p_role = 'manager' then
    update public.organizations set manager_id = m.user_id where id = m.org_id;
  elsif m.role = 'manager' then
    update public.organizations set manager_id = null
    where id = m.org_id and manager_id = m.user_id;
  end if;
end;
$$
language plpgsql
security definer
set search_path = public;
grant execute on function public.update_my_invitee(uuid,text,text,text,text,uuid) to authenticated;
