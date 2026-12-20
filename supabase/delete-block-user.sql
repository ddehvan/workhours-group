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

alter table public.organizations
add column if not exists blocked boolean
not null default false;
alter table public.memberships
add column if not exists status text
not null default 'active';
create or replace function public.is_org_blocked(
p_org uuid)
returns boolean
as $$
select coalesce((
select blocked from public.organizations
where id=p_org),false);
$$
language sql
stable
security definer
set search_path=public;
drop function if exists
public.my_pending_invitations();
create function public.my_pending_invitations()
returns table (
id uuid,org_id uuid,org_name text,
email text,role text,branch_id uuid,
expires_at timestamptz)
as $$
select i.id,i.org_id,o.name,i.email::text,
i.role,i.branch_id,i.expires_at
from public.invitations i
join public.organizations o on o.id=i.org_id
where i.status='pending'
and coalesce(o.blocked,false)=false
and i.expires_at>now()
and lower(i.email::text)=
lower(coalesce(auth.jwt()->>'email',''))
order by i.expires_at;
$$
language sql
stable
security definer
set search_path=public;
grant execute on function
public.my_pending_invitations() to authenticated;
create or replace function public.accept_invitation(
p_invitation uuid)
returns uuid
as $$
declare
inv public.invitations%rowtype;
mid uuid;
my_email text;
begin
my_email:=lower(coalesce(
auth.jwt()->>'email',''));
select * into inv from public.invitations
where id=p_invitation for update;
if not found or inv.status<>'pending'
or inv.expires_at<=now()
or public.is_org_blocked(inv.org_id)
or lower(inv.email::text)<>my_email then
raise exception 'Invitation unavailable';
end if;
insert into public.profiles(id,display_name)
values(auth.uid(),'')
on conflict(id) do nothing;
if inv.role='manager' then
update public.memberships m
set role='assistant_manager',scope='all'
where m.org_id=inv.org_id
and m.role='manager'
and m.user_id<>auth.uid()
and not exists(
select 1 from public.profiles p
where p.id=m.user_id and p.platform_owner);
update public.organizations
set manager_id=auth.uid()
where id=inv.org_id;
end if;
insert into public.memberships(
org_id,user_id,role,scope,active,
status,invited_by,supervisor_id)
values(
inv.org_id,auth.uid(),inv.role,
case when inv.role in(
'manager','sales_manager','accountant')
then 'all'
when inv.branch_id is not null
then 'branch' else 'self' end,
true,'active',inv.invited_by,
case when inv.role='manager'
then null else inv.invited_by end)
on conflict(org_id,user_id) do update
set role=excluded.role,
scope=excluded.scope,
active=true,status='active',
invited_by=excluded.invited_by,
supervisor_id=excluded.supervisor_id
returning id into mid;
delete from public.membership_branches
where membership_id=mid;
if inv.branch_id is not null then
insert into public.membership_branches(
membership_id,branch_id)
values(mid,inv.branch_id)
on conflict do nothing;
end if;
update public.invitations
set status='accepted' where id=inv.id;
return inv.org_id;
end;
$$
language plpgsql
security definer
set search_path=public;
grant execute on function
public.accept_invitation(uuid) to authenticated;
commit;
