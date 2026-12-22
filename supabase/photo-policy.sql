begin;
alter table public.memberships
add column if not exists
photo_policy text not null
default 'required';
alter table public.memberships
alter column photo_policy
set default 'required';
update public.memberships
set photo_policy='required'
where photo_policy='optional';
create or replace function
public.can_set_photo_policy(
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
public.can_set_photo_policy(uuid)
from public;
grant execute on function
public.can_set_photo_policy(uuid)
to authenticated;
create or replace function
public.member_photo_policies(
p_org uuid)
returns table(
membership_id uuid,
photo_policy text,
can_set boolean)
language sql
stable
security definer
set search_path=public
as $$
select m.id,m.photo_policy,
public.can_set_photo_policy(m.id)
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
or public.can_set_photo_policy(m.id));
$$;
revoke all on function
public.member_photo_policies(uuid)
from public;
grant execute on function
public.member_photo_policies(uuid)
to authenticated;
create or replace function
public.set_member_photo_policy(
p_membership uuid,
p_photo_policy text)
returns table(
membership_id uuid,
photo_policy text,
can_set boolean)
language plpgsql
security definer
set search_path=public
as $$
begin
if p_photo_policy not in
('required','off')
then
raise exception 'bad_photo_policy';
end if;
if not public.can_set_photo_policy(
p_membership)
then
raise exception 'not_allowed';
end if;
update public.memberships
set photo_policy=p_photo_policy
where id=p_membership;
return query
select m.id,m.photo_policy,
public.can_set_photo_policy(m.id)
from public.memberships m
where m.id=p_membership;
end;
$$;
revoke all on function
public.set_member_photo_policy(
uuid,text)
from public;
grant execute on function
public.set_member_photo_policy(
uuid,text)
to authenticated;
create or replace function
public.guard_photo_policy()
returns trigger
language plpgsql
security definer
set search_path=public
as $$
begin
if auth.uid() is null then
return new;
end if;
if old.photo_policy is distinct from
new.photo_policy
and not public.can_set_photo_policy(
old.id)
then
raise exception 'not_allowed';
end if;
return new;
end;
$$;
drop trigger if exists
memberships_guard_photo_policy
on public.memberships;
create trigger
memberships_guard_photo_policy
before update of photo_policy
on public.memberships
for each row
execute function
public.guard_photo_policy();
commit;

-- photo-default-fix
begin;
alter table public.memberships
add column if not exists
photo_policy text not null
default 'required';
alter table public.memberships
alter column photo_policy
set default 'required';
update public.memberships
set photo_policy='required'
where photo_policy is null
or photo_policy='optional';
insert into storage.buckets
(id,name,public)
values
('clock-photos','clock-photos',false)
on conflict (id) do nothing;
drop policy if exists
clock_photos_write
on storage.objects;
create policy
clock_photos_write
on storage.objects
for insert
to authenticated
with check (
bucket_id='clock-photos'
and (storage.foldername(name))[2]
=auth.uid()::text);
drop policy if exists
clock_photos_update_own
on storage.objects;
create policy
clock_photos_update_own
on storage.objects
for update
to authenticated
using (
bucket_id='clock-photos'
and (storage.foldername(name))[2]
=auth.uid()::text)
with check (
bucket_id='clock-photos'
and (storage.foldername(name))[2]
=auth.uid()::text);
notify pgrst, 'reload schema';
commit;

begin;
insert into storage.buckets
(id,name,public)
values
('clock-photos','clock-photos',false)
on conflict (id) do nothing;
drop policy if exists
clock_photos_read
on storage.objects;
create policy
clock_photos_read
on storage.objects
for select
to authenticated
using (
bucket_id='clock-photos'
and (
(storage.foldername(name))[2]
=auth.uid()::text
or public.can_see_user(
((storage.foldername(name))[1])::uuid,
((storage.foldername(name))[2])::uuid
)
)
);
notify pgrst, 'reload schema';
commit;
