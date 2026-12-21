-- ورژن 2.56: a deleted user is NOT an existing account.
-- Davoud Dec 21: «کاربر ۲ را حذف کرده ام چرا دعوت با ایمیل تیک ندارد؟»
-- Cause: email_has_account / invite_link_info counted any leftover
-- public.user_emails row, and the client counted the preserved
-- invitee-link row and the old accepted invitation. Those survive
-- whole-user delete on purpose (parent email + org), so a deleted
-- email looked like a member and ارسال ایمیل stayed unticked.
-- Fix: an email has an account only when a live auth.users row
-- stands behind it. Orphan user_emails/profiles rows (no auth user)
-- are cleaned up. Run once in Supabase SQL Editor; idempotent.
begin;

delete from public.user_emails e
where not exists (select 1 from auth.users u where u.id = e.user_id);

delete from public.profiles p
where not exists (select 1 from auth.users u where u.id = p.id);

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
      or exists (
        select 1
        from public.user_emails e
        join auth.users u on u.id = e.user_id
        where lower(e.email) = lower(p_email)
      )
    else false
  end;
$$;
revoke all on function public.email_has_account(text) from public;
grant execute on function public.email_has_account(text) to authenticated;

drop function if exists public.invite_link_info(uuid);
create function public.invite_link_info(p_invitation uuid)
returns table (email text, org_name text, role text, status text, has_account boolean)
language sql
security definer
set search_path = public
as $$
  select
    case when i.status = 'pending' and i.expires_at > now() then i.email::text end,
    case when i.status = 'pending' and i.expires_at > now() then o.name end,
    case when i.status = 'pending' and i.expires_at > now() then i.role end,
    case when i.status = 'pending' and i.expires_at <= now() then 'expired' else i.status end,
    case when i.status = 'pending' and i.expires_at > now() then
      exists (select 1 from auth.users u where lower(u.email) = lower(i.email))
      or exists (
        select 1
        from public.user_emails e
        join auth.users u on u.id = e.user_id
        where lower(e.email) = lower(i.email)
      )
    else false end
  from public.invitations i
  join public.organizations o on o.id = i.org_id
  where i.id = p_invitation;
$$;
revoke all on function public.invite_link_info(uuid) from public;
grant execute on function public.invite_link_info(uuid) to anon, authenticated;

commit;
