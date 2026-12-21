begin;
drop function if exists
  public.my_all_invitees();
create function
  public.my_all_invitees()
returns table (
  id uuid, user_id uuid, email text,
  first_name text,
  last_name text, display_name text,
  invitee_name text,
  role text, status text, blocked
  boolean, org_names text,
  last_org_name text, membership_id
  uuid, membership_org_id uuid,
  branch_id uuid, branch_ids uuid[],
  pending_count bigint,
  can_invite_override boolean,
  pay_settings jsonb)
as $$
begin
  perform
  public.claim_my_invitee_links();
  update public.invitee_links l
  set invitee_id = u.id
  from auth.users u
  where l.inviter_id = auth.uid()
    and l.invitee_id is null
    and lower(u.email) =
  lower(l.email)
    and exists (
      select 1 from public.invitations
  i
      where i.invited_by = auth.uid()
        and i.org_id = l.org_id
        and lower(i.email::text) =
  lower(l.email)
        and i.status = 'pending');
  perform
  public.sync_invitee_link_org(
  auth.uid(),
  coalesce(u.id, e.user_id),
  i.email::text,
  coalesce(i.invitee_name, ''),
  i.role, o.name, 'pending',
  i.id, i.org_id)
  from public.invitations i
  join public.organizations o
  on o.id = i.org_id
  left join auth.users u
  on lower(u.email) =
  lower(i.email::text)
  left join public.user_emails e
  on lower(e.email::text) =
  lower(i.email::text)
  where i.status = 'pending'
  and coalesce(u.id, e.user_id)
  is not null
  and (i.invited_by = auth.uid()
  or lower(coalesce(
  i.invited_by_email, '')) =
  lower(coalesce(
  auth.jwt() ->> 'email', '')));
  return query
  select l.id, l.invitee_id,
    coalesce((select e.email::text
  from public.user_emails e
      where e.user_id = l.invitee_id
      order by e.is_primary desc limit
  1), u.email, l.email),
    coalesce(p.first_name, ''),
  coalesce(p.last_name, ''),
    coalesce(p.display_name, ''),
  l.invitee_name,
    coalesce((select m.role from
  public.memberships m
      where m.user_id = l.invitee_id
  and m.org_id = l.org_id
      limit 1), l.role),
    case
      when exists (
        select 1 from
  public.memberships mm
        where mm.user_id =
  l.invitee_id
          and mm.org_id = l.org_id)
        then 'accepted'
      when l.invitee_id is not null
  and exists (
        select 1 from
  public.invitations i
        where i.invited_by =
  auth.uid()
          and i.org_id = l.org_id
          and lower(i.email::text) =
  lower(l.email)
          and i.status = 'pending')
        then 'waiting_acceptance'
      when l.status = 'accepted' then
  'accepted'
      else 'pending' end,
    coalesce(p.blocked, false),
    coalesce(nullif((select
  string_agg(distinct o.name, ', ')
      from public.memberships m
      join public.organizations o on
  o.id = m.org_id
      where m.user_id = l.invitee_id),
  ''), l.org_name),
    l.org_name,
    (select m.id from
  public.memberships m
      where m.user_id = l.invitee_id
  and m.org_id = l.org_id
      limit 1),
    l.org_id,
    (select mb.branch_id from
  public.memberships m
      join public.membership_branches
  mb
        on mb.membership_id = m.id
      where m.user_id = l.invitee_id
  and m.org_id = l.org_id
      limit 1),
    coalesce(
      (select array_agg(mb.branch_id
  order by b.name)
       from public.memberships m
       join public.membership_branches
  mb
         on mb.membership_id = m.id
       join public.branches b on b.id
  = mb.branch_id
       where m.user_id = l.invitee_id
  and m.org_id = l.org_id),
      (select coalesce(i.branch_ids,
              case when i.branch_id is
  not null
                then
  array[i.branch_id] end)
       from public.invitations i
       where i.invited_by = auth.uid()
  and i.org_id = l.org_id
         and lower(i.email::text) =
  lower(l.email)
         and i.status = 'pending'
       order by i.expires_at desc
  limit 1)),
    (select count(*) from
  public.invitations i
      where i.invited_by = auth.uid()
  and i.org_id = l.org_id
        and lower(i.email::text) =
  lower(l.email)
        and i.status = 'pending'),
    coalesce(
      (select case when
  jsonb_typeof(m.perms ->
  'can_invite') = 'boolean'
        then (m.perms ->>
  'can_invite')::boolean end
       from public.memberships m
       where m.user_id = l.invitee_id
  and m.org_id = l.org_id
       limit 1),
      (select case when
  jsonb_typeof(i.perms ->
  'can_invite') = 'boolean'
        then (i.perms ->>
  'can_invite')::boolean end
       from public.invitations i
       where i.invited_by = auth.uid()
  and i.org_id = l.org_id
         and lower(i.email::text) =
  lower(l.email)
         and i.status = 'pending'
       order by i.expires_at desc
  limit 1)),
    coalesce(
      (select m.pay_settings from
  public.memberships m
       where m.user_id = l.invitee_id
  and m.org_id = l.org_id
       limit 1),
      (select i.pay_settings from
  public.invitations i
       where i.invited_by = auth.uid()
  and i.org_id = l.org_id
         and lower(i.email::text) =
  lower(l.email)
         and i.status = 'pending'
       order by i.expires_at desc
  limit 1))
  from public.invitee_links l
  left join public.profiles p on p.id
  = l.invitee_id
  left join auth.users u on u.id =
  l.invitee_id
  where l.inviter_id = auth.uid()
    and l.invitee_id is distinct from
  auth.uid()
    and lower(l.email) <>
  lower(coalesce(auth.jwt() ->>
  'email', ''))
    and (l.status in ('pending',
  'accepted')
         or l.invitee_id is not null)
    and (l.org_id is null or
  public.is_owner()
         or exists (select 1 from
  public.memberships me
           where me.user_id =
  auth.uid() and me.org_id = l.org_id
             and me.active))
  order by
  lower(coalesce(p.display_name,
  l.invitee_name, l.email));
end;
$$ language plpgsql security definer
  set search_path = public;
grant execute on function
public.my_all_invitees()
to authenticated;

create or replace function
public.guard_pending_invitation()
returns trigger
as $$
begin
if tg_op = 'DELETE' then
if old.status = 'pending'
and old.expires_at > now()
and exists (
select 1
from public.organizations o
where o.id = old.org_id) then
return null;
end if;
return old;
end if;
if old.status = 'pending'
and new.status not in (
'pending', 'accepted',
'cancelled', 'expired') then
new.status := 'pending';
end if;
return new;
end;
$$
language plpgsql
security definer
set search_path = public;
drop trigger if exists
guard_pending_invitation
on public.invitations;
create trigger
guard_pending_invitation
before delete or update of status
on public.invitations
for each row
execute function
public.guard_pending_invitation();
commit;
