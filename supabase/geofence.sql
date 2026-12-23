begin;
alter table public.memberships
add column if not exists
geofence_required boolean not null
default true;
alter table public.memberships
alter column geofence_required
set default true;
update public.memberships
set geofence_required=true
where geofence_required is null;
create or replace function
public.can_set_geofence_policy(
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
public.can_set_geofence_policy(uuid)
from public;
grant execute on function
public.can_set_geofence_policy(uuid)
to authenticated;
create or replace function
public.member_geofence_policies(
p_org uuid)
returns table(
membership_id uuid,
geofence_required boolean,
can_set boolean)
language sql
stable
security definer
set search_path=public
as $$
select m.id,
coalesce(m.geofence_required,true),
public.can_set_geofence_policy(m.id)
from public.memberships m
where m.org_id=p_org
and m.active
and not exists(
select 1 from public.profiles p
where p.id=m.user_id
and coalesce(p.platform_owner,false))
and (
m.user_id=auth.uid()
or public.my_role(p_org)='manager'
or public.can_set_geofence_policy(m.id));
$$;
revoke all on function
public.member_geofence_policies(uuid)
from public;
grant execute on function
public.member_geofence_policies(uuid)
to authenticated;
create or replace function
public.set_member_geofence_policy(
p_membership uuid,
p_geofence_required boolean)
returns table(
membership_id uuid,
geofence_required boolean,
can_set boolean)
language plpgsql
security definer
set search_path=public
as $$
begin
if p_geofence_required is null then
raise exception 'bad_geofence_policy';
end if;
if not public.can_set_geofence_policy(
p_membership)
then
raise exception 'not_allowed';
end if;
update public.memberships
set geofence_required=
p_geofence_required
where id=p_membership;
return query
select m.id,
coalesce(m.geofence_required,true),
public.can_set_geofence_policy(m.id)
from public.memberships m
where m.id=p_membership;
end;
$$;
revoke all on function
public.set_member_geofence_policy(
uuid,boolean)
from public;
grant execute on function
public.set_member_geofence_policy(
uuid,boolean)
to authenticated;
create or replace function
public.guard_geofence_policy()
returns trigger
language plpgsql
security definer
set search_path=public
as $$
begin
if auth.uid() is null then
return new;
end if;
if old.geofence_required is distinct from
new.geofence_required
and not public.can_set_geofence_policy(
old.id)
then
raise exception 'not_allowed';
end if;
return new;
end;
$$;
drop trigger if exists
memberships_guard_geofence_policy
on public.memberships;
create trigger
memberships_guard_geofence_policy
before update of geofence_required
on public.memberships
for each row
execute function
public.guard_geofence_policy();
create or replace function
public.guard_branch_location()
returns trigger
language plpgsql
set search_path=public
as $$
begin
if new.lat is null
or new.lng is null
or coalesce(new.radius_m,0)<=0
or new.lat<-90 or new.lat>90
or new.lng<-180 or new.lng>180 then
raise exception
'branch_location_required';
end if;
return new;
end;
$$;
drop trigger if exists
branches_guard_location
on public.branches;
create trigger
branches_guard_location
before insert or update of
lat,lng,radius_m
on public.branches
for each row
execute function
public.guard_branch_location();
create or replace function
public.clock_punch(
p_org uuid,
p_branch uuid,
p_action text,
p_client_id text,
p_punched_at timestamptz,
p_lat double precision default null,
p_lng double precision default null,
p_photo_path text default null)
returns public.records
language plpgsql
security definer
set search_path=public
as $$
declare
m public.memberships;
o public.organizations;
b public.branches;
r public.records;
begin
if auth.uid() is null then
raise exception 'not_signed_in';
end if;
if p_action not in ('in','out') then
raise exception 'bad_clock_action';
end if;
if coalesce(btrim(p_client_id),'')='' then
raise exception 'missing_client_id';
end if;
if p_punched_at is null
or p_punched_at>now()+interval '5 min'
or p_punched_at<now()-interval '31 days'
then
raise exception 'bad_punch_time';
end if;
select * into o
from public.organizations
where id=p_org;
if not found or o.blocked then
raise exception 'organization_blocked';
end if;
select * into m
from public.memberships
where org_id=p_org
and user_id=auth.uid()
and active;
if not found then
raise exception 'not_a_member';
end if;
perform set_config(
'app.clock_punch','1',true);
if p_action='in' then
select * into r
from public.records
where clock_in_client_id=p_client_id;
if found then return r; end if;
else
select * into r
from public.records
where clock_out_client_id=p_client_id;
if found then return r; end if;
end if;
if p_branch is not null then
select * into b
from public.branches
where id=p_branch and org_id=p_org;
if not found then
raise exception 'bad_branch';
end if;
if m.scope='branch' and not exists(
select 1
from public.membership_branches mb
where mb.membership_id=m.id
and mb.branch_id=p_branch) then
raise exception 'branch_not_allowed';
end if;
elsif exists(
select 1 from public.branches
where org_id=p_org)
and (m.scope<>'branch' or exists(
select 1
from public.membership_branches mb
where mb.membership_id=m.id)) then
raise exception 'branch_required';
end if;
if coalesce(m.geofence_required,true) then
if p_branch is null
or b.id is null
or b.lat is null
or b.lng is null
or coalesce(b.radius_m,0)<=0 then
raise exception 'branch_location_required';
end if;
if p_lat is null or p_lng is null then
raise exception 'outside_geofence';
end if;
if 6371000*2*asin(least(1,sqrt(
power(sin(radians(b.lat-p_lat)/2),2)
+cos(radians(p_lat))*cos(radians(b.lat))
*power(sin(radians(b.lng-p_lng)/2),2)
)))>b.radius_m then
raise exception 'outside_geofence';
end if;
end if;
if p_action='in' then
select * into r
from public.records
where org_id=p_org
and user_id=auth.uid()
and type='shift'
and clock_in is not null
and clock_out is null
order by clock_in desc
limit 1;
if found then return r; end if;
insert into public.records(
client_id,org_id,user_id,branch_id,
type,record_date,clock_in,
clock_in_client_id,photo_path,
clock_in_photo_path,lat,lng,
clock_in_lat,clock_in_lng,punched_at)
values(
p_client_id,p_org,auth.uid(),p_branch,
'shift',
(p_punched_at at time zone
coalesce(o.timezone,'America/Toronto'))::date,
p_punched_at,p_client_id,p_photo_path,
p_photo_path,p_lat,p_lng,
p_lat,p_lng,p_punched_at)
returning * into r;
return r;
end if;
select * into r
from public.records
where org_id=p_org
and user_id=auth.uid()
and type='shift'
and clock_in is not null
and clock_out is null
order by clock_in desc
limit 1
for update;
if not found then
raise exception 'no_open_shift';
end if;
if p_punched_at<r.clock_in then
raise exception 'bad_punch_time';
end if;
update public.records
set clock_out=p_punched_at,
clock_out_client_id=p_client_id,
clock_out_photo_path=p_photo_path,
clock_out_lat=p_lat,
clock_out_lng=p_lng,
photo_path=coalesce(p_photo_path,photo_path),
lat=coalesce(p_lat,lat),
lng=coalesce(p_lng,lng),
punched_at=p_punched_at,
hours=round((extract(epoch from
(p_punched_at-r.clock_in))/3600)::numeric,4)
where id=r.id
returning * into r;
return r;
end;
$$;
revoke all on function
public.clock_punch(
uuid,uuid,text,text,timestamptz,
double precision,double precision,text)
from public;
grant execute on function
public.clock_punch(
uuid,uuid,text,text,timestamptz,
double precision,double precision,text)
to authenticated;
notify pgrst, 'reload schema';
commit;
