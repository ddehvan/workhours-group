begin;
alter table public.profiles
add column if not exists blocked boolean
not null default false;
alter table public.profiles
add column if not exists blocked_at timestamptz;
alter table public.profiles
add column if not exists blocked_by uuid;
alter table public.organizations
add column if not exists blocked_by uuid;
alter table public.memberships
add column if not exists invited_by uuid;
do $fix$
declare
x text[];
r record;
begin
foreach x slice 1 in array array[
array['profiles','id','auth','users','cascade'],
array['profiles','blocked_by','public','profiles','set null'],
array['user_emails','user_id','public','profiles','cascade'],
array['organizations','manager_id','public','profiles','set null'],
array['organizations','created_by','public','profiles','set null'],
array['organizations','blocked_by','public','profiles','set null'],
array['memberships','user_id','public','profiles','cascade'],
array['memberships','supervisor_id','public','profiles','set null'],
array['memberships','invited_by','public','profiles','set null'],
array['invitations','invited_by','public','profiles','set null'],
array['invitations','branch_id','public','branches','set null'],
array['rates','user_id','public','profiles','cascade'],
array['rates','changed_by','public','profiles','set null'],
array['records','user_id','public','profiles','cascade'],
array['records','branch_id','public','branches','set null'],
array['closed_months','closed_by','public','profiles','set null']
]
loop
if exists (
select 1 from information_schema.columns
where table_schema='public'
and table_name=x[1] and column_name=x[2]
) then
for r in
select con.conname
from pg_constraint con
join pg_class rel on rel.oid=con.conrelid
join pg_namespace ns on ns.oid=rel.relnamespace
join pg_attribute att on att.attrelid=rel.oid
and att.attnum=any(con.conkey)
where ns.nspname='public'
and rel.relname=x[1]
and att.attname=x[2]
and con.contype='f'
loop
execute format(
'alter table public.%I drop constraint %I',
x[1],r.conname);
end loop;
execute format(
'alter table public.%I add constraint %I '
||'foreign key (%I) references %I.%I(id) '
||'on delete %s',
x[1],x[1]||'_'||x[2]||'_fkey',
x[2],x[3],x[4],x[5]);
end if;
end loop;
end
$fix$;
create or replace function public.my_invitee_user(
p_membership uuid)
returns uuid
as $$
declare
m public.memberships%rowtype;
begin
if not public.is_owner() then
raise exception 'Only the platform manager can do this';
end if;
select * into m from public.memberships
where id=p_membership;
if not found then
raise exception 'Membership not found';
end if;
if m.user_id=auth.uid() then
raise exception 'You cannot do this to yourself';
end if;
if not (m.invited_by=auth.uid()
or m.role='manager') then
raise exception 'Not your invitee';
end if;
if exists (
select 1 from public.profiles p
where p.id=m.user_id and p.platform_owner) then
raise exception 'Cannot do this to platform manager';
end if;
return m.user_id;
end;
$$
language plpgsql
security definer
set search_path=public;
revoke all on function
public.my_invitee_user(uuid)
from public,anon,authenticated;
create or replace function public.delete_my_invitee(
p_membership uuid)
returns void
as $$
declare
v_user uuid:=public.my_invitee_user(p_membership);
begin
delete from auth.users where id=v_user;
delete from public.profiles where id=v_user;
end;
$$
language plpgsql
security definer
set search_path=public;
grant execute on function
public.delete_my_invitee(uuid) to authenticated;
create or replace function public.set_my_invitee_blocked(
p_membership uuid,p_blocked boolean)
returns void
as $$
declare
v_user uuid:=public.my_invitee_user(p_membership);
begin
update public.profiles
set blocked=p_blocked,
blocked_at=case when p_blocked
then now() else null end,
blocked_by=case when p_blocked
then auth.uid() else null end
where id=v_user;
update public.memberships
set status=case when p_blocked
then 'blocked' else 'active' end,
active=not p_blocked
where user_id=v_user;
end;
$$
language plpgsql
security definer
set search_path=public;
grant execute on function
public.set_my_invitee_blocked(uuid,boolean)
to authenticated;
create or replace function public.my_blocked()
returns boolean
as $$
select coalesce((
select blocked from public.profiles
where id=auth.uid()),false)
or exists (
select 1 from public.memberships
where user_id=auth.uid()
and status='blocked');
$$
language sql
stable
security definer
set search_path=public;
grant execute on function
public.my_blocked() to authenticated;
create or replace function public.my_invitee_orgs(
p_membership uuid)
returns table (
membership_id uuid,org_id uuid,
org_name text,role text,status text)
as $$
declare
v_user uuid:=public.my_invitee_user(p_membership);
begin
return query
select m.id,o.id,o.name,m.role,m.status
from public.memberships m
join public.organizations o on o.id=m.org_id
where m.user_id=v_user
order by o.name;
end;
$$
language plpgsql
security definer
set search_path=public;
grant execute on function
public.my_invitee_orgs(uuid) to authenticated;
create or replace function public.remove_my_invitee_org(
p_membership uuid,p_target_membership uuid)
returns void
as $$
declare
v_user uuid:=public.my_invitee_user(p_membership);
t public.memberships%rowtype;
begin
select * into t from public.memberships
where id=p_target_membership;
if not found or t.user_id<>v_user then
raise exception 'Membership not found for invitee';
end if;
if t.role='manager' then
update public.organizations
set manager_id=null
where id=t.org_id and manager_id=v_user;
end if;
delete from public.memberships where id=t.id;
end;
$$
language plpgsql
security definer
set search_path=public;
grant execute on function
public.remove_my_invitee_org(uuid,uuid)
to authenticated;
commit;
