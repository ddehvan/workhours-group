-- Davoud Dec 30, 2026: server clock + delayed/unverified mark.
-- Punch time comes from server_now() at tap; phone clock cannot
-- set it. Submitted >10 min later or unverified -> punch_delayed
-- (red badge for manager). Idempotent; run once in SQL Editor.
begin;
alter table public.records
add column if not exists punch_delayed boolean not null default false;
create or replace function public.server_now()
returns timestamptz language sql stable
set search_path=public as $$ select now(); $$;
revoke all on function public.server_now() from public;
grant execute on function public.server_now() to authenticated;
drop function if exists public.clock_punch(uuid,uuid,text,text,timestamptz,double precision,double precision,text);
create or replace function
public.clock_punch(
p_org uuid,
p_branch uuid,
p_action text,
p_client_id text,
v_punch timestamptz,
p_lat double precision default null,
p_lng double precision default null,
p_photo_path text default null,
p_time_unverified boolean default false)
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
v_now timestamptz:=now();
v_punch timestamptz;
v_delayed boolean;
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
if v_punch is null
or v_punch>v_now+interval '1 min'
or v_punch<v_now-interval '31 days'
then
raise exception 'bad_punch_time';
end if;
v_punch:=least(v_punch,v_now);
v_delayed:=coalesce(p_time_unverified,false)
or v_now-v_punch>interval '10 min';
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
clock_in_lat,clock_in_lng,punched_at,punch_delayed)
values(
p_client_id,p_org,auth.uid(),p_branch,
'shift',
(v_punch at time zone
coalesce(o.timezone,'America/Toronto'))::date,
v_punch,p_client_id,p_photo_path,
p_photo_path,p_lat,p_lng,
p_lat,p_lng,v_punch,v_delayed)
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
if v_punch<r.clock_in then
raise exception 'bad_punch_time';
end if;
update public.records
set clock_out=v_punch,
clock_out_client_id=p_client_id,
clock_out_photo_path=p_photo_path,
clock_out_lat=p_lat,
clock_out_lng=p_lng,
photo_path=coalesce(p_photo_path,photo_path),
lat=coalesce(p_lat,lat),
lng=coalesce(p_lng,lng),
punched_at=v_punch,
punch_delayed=punch_delayed or v_delayed,
hours=round((extract(epoch from
(v_punch-r.clock_in))/3600)::numeric,4)
where id=r.id
returning * into r;
return r;
end;
$$;
revoke all on function
public.clock_punch(
uuid,uuid,text,text,timestamptz,
double precision,double precision,text,boolean)
from public;
grant execute on function
public.clock_punch(
uuid,uuid,text,text,timestamptz,
double precision,double precision,text,boolean)
to authenticated;
notify pgrst, 'reload schema';
commit;
