-- ورژن 2.31: existing account? invite link lands on login, not registration.
-- invite_link_info now also returns has_account (auth user, user_emails row,
-- or public.memberships row for the invited email; the membership table is
-- public.memberships). Run once in Supabase SQL Editor; idempotent.
begin;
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
      or exists (select 1 from public.user_emails e where lower(e.email) = lower(i.email))
      or exists (
        select 1
        from public.memberships m
        join public.user_emails e on e.user_id = m.user_id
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
