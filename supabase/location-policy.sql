begin;
alter table public.memberships
add column if not exists
location_policy text not null
default 'required';
alter table public.memberships
alter column location_policy
set default 'required';
update public.memberships
set location_policy='required'
where location_policy='optional';
create or replace function
public.can_set_location_policy(
p_membership uuid)
returns boolean
language plpgsql
stable
security definer
set search_path=public
as $$
declare
target public.memberships;
caller public.memberships;
perms jsonb;
begin
select * into target
from public.memberships
where id=p_membership
and active;
if not found then
return false;
end if;
if exists(
select 1 from public.profiles p
where p.id=target.user_id
and coalesce(p.platform_owner,false))
then
return false;
end if;
select * into caller
from public.memberships
where org_id=target.org_id
and user_id=auth.uid()
and active;
if not found then
return false;
end if;
if caller.role='manager' then
return true;
end if;
if target.role='manager' then
return false;
end if;
perms:=public.member_perms_org(caller.id);
if coalesce(
(perms->>'manage_access')::boolean,
false)
then
return true;
end if;
if coalesce(
(perms->>'manage_members')::boolean,
false)
and (
target.user_id=auth.uid()
or public.is_ancestor_of(
target.org_id,target.user_id))
then
return true;
end if;
return false;
end;
$$;
revoke all on function
public.can_set_location_policy(uuid)
from public;
grant execute on function
public.can_set_location_policy(uuid)
to authenticated;
create or replace function
public.member_location_policies(
p_org uuid)
returns table(
membership_id uuid,
location_policy text,
can_set boolean)
language sql
stable
security definer
set search_path=public
as $$
select m.id,m.location_policy,
public.can_set_location_policy(m.id)
from public.memberships m
where m.org_id=p_org
and m.active
and not exists(
select 1 from public.profiles p
where p.id=m.user_id
and coalesce(p.platform_owner,false))
and (
public.my_role(p_org)='manager'
or coalesce(
(public.member_perms_org(
(select c.id
from public.memberships c
where c.org_id=p_org
and c.user_id=auth.uid()
and c.active))
->>'manage_access')::boolean,
false)
or public.can_set_location_policy(m.id));
$$;
revoke all on function
public.member_location_policies(uuid)
from public;
grant execute on function
public.member_location_policies(uuid)
to authenticated;
create or replace function
public.set_member_location_policy(
p_membership uuid,
p_location_policy text)
returns table(
membership_id uuid,
location_policy text,
can_set boolean)
language plpgsql
security definer
set search_path=public
as $$
begin
if p_location_policy not in
('required','off')
then
raise exception 'bad_location_policy';
end if;
if not public.can_set_location_policy(
p_membership)
then
raise exception 'not_allowed';
end if;
update public.memberships
set location_policy=p_location_policy
where id=p_membership;
return query
select m.id,m.location_policy,
public.can_set_location_policy(m.id)
from public.memberships m
where m.id=p_membership;
end;
$$;
revoke all on function
public.set_member_location_policy(
uuid,text)
from public;
grant execute on function
public.set_member_location_policy(
uuid,text)
to authenticated;
create or replace function
public.guard_location_policy()
returns trigger
language plpgsql
security definer
set search_path=public
as $$
begin
if auth.uid() is null then
return new;
end if;
if old.location_policy is distinct from
new.location_policy
and not public.can_set_location_policy(
old.id)
then
raise exception 'not_allowed';
end if;
return new;
end;
$$;
drop trigger if exists
memberships_guard_location_policy
on public.memberships;
create trigger
memberships_guard_location_policy
before update of location_policy
on public.memberships
for each row
execute function
public.guard_location_policy();
commit;
