begin;
drop function if exists
public.financial_members(uuid);
create function
public.financial_members(p_org uuid)
returns table (
membership_id uuid,
user_id uuid,
name text,
email text,
role text,
membership_org_id uuid,
inviter_name text,
inviter_email text,
edit_financial_override boolean,
can_edit_financial boolean,
is_self boolean,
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
(select e.email
from public.user_emails e
where e.user_id = m.user_id
order by e.is_primary desc
limit 1),
(select u.email
from auth.users u
where u.id = m.user_id), ''),
m.role,
m.org_id,
coalesce(nullif(trim(concat_ws(' ',
ip.first_name, ip.last_name)), ''),
ip.display_name, ''),
coalesce(nullif(
m.invited_by_email, ''),
(select e.email
from public.user_emails e
where e.user_id = m.invited_by
order by e.is_primary desc
limit 1),
(select u.email
from auth.users u
where u.id = m.invited_by), ''),
case when jsonb_typeof(
m.perms ->
'edit_financial_settings') =
'boolean'
then (m.perms ->>
'edit_financial_settings')::boolean
end,
public.
can_edit_financial_member(m.id),
m.user_id = auth.uid(),
case when
m.user_id = auth.uid()
or public.
can_edit_financial_member(m.id)
then m.pay_settings end
from public.memberships m
left join public.profiles pr
on pr.id = m.user_id
left join public.profiles ip
on ip.id = m.invited_by
where m.org_id = p_org
and m.active
and not public.is_owner()
and not coalesce(
pr.platform_owner, false)
and (
m.user_id = auth.uid()
or public.
can_edit_financial_member(m.id)
)
and (
public.my_role(p_org) = 'manager'
or public.has_financial_permission(
p_org, auth.uid())
or m.user_id = auth.uid()
)
order by
(m.user_id = auth.uid()) desc,
public.role_rank_org(p_org, m.role),
3, 4;
$$;
revoke all on function
public.financial_members(uuid)
from public;
grant execute on function
public.financial_members(uuid)
to authenticated;
notify pgrst, 'reload schema';
commit;
