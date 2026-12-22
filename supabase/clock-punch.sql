begin;
alter table public.memberships
add column if not exists
photo_policy text not null default 'required';
alter table public.memberships
add column if not exists
location_policy text not null default 'required';
alter table public.memberships
alter column photo_policy
set default 'required';
alter table public.memberships
alter column location_policy
set default 'required';
update public.memberships
set photo_policy='required'
where photo_policy='optional';
update public.memberships
set location_policy='required'
where location_policy='optional';
alter table public.organizations
add column if not exists blocked
boolean not null default false;
alter table public.records
add column if not exists
clock_in_client_id text;
alter table public.records
add column if not exists
clock_out_client_id text;
alter table public.records
add column if not exists
clock_in_photo_path text;
alter table public.records
add column if not exists
clock_out_photo_path text;
alter table public.records
add column if not exists
clock_in_lat double precision;
alter table public.records
add column if not exists
clock_in_lng double precision;
alter table public.records
add column if not exists
clock_out_lat double precision;
alter table public.records
add column if not exists
clock_out_lng double precision;
create unique index if not exists
records_clock_in_client_uidx
on public.records(clock_in_client_id)
where clock_in_client_id is not null;
create unique index if not exists
records_clock_out_client_uidx
on public.records(clock_out_client_id)
where clock_out_client_id is not null;
create index if not exists
records_open_shift_idx
on public.records(org_id,user_id,clock_in)
where type='shift' and clock_out is null;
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

create or replace function
public.can_set_clock_policies(
p_membership uuid)
returns boolean
language plpgsql
stable
security definer
set search_path=public
as $$
declare
m public.memberships;
caller uuid;
perms jsonb;
begin
select * into m
from public.memberships
where id=p_membership
and active;
if not found then
return false;
end if;
if exists(
select 1 from public.profiles p
where p.id=m.user_id
and coalesce(p.platform_owner,false))
then
return false;
end if;
if public.my_role(m.org_id)='manager' then
return true;
end if;
select id into caller
from public.memberships
where org_id=m.org_id
and user_id=auth.uid()
and active;
if caller is not null then
perms:=public.member_perms_org(caller);
if coalesce(
(perms->>'manage_members')::boolean,
false)
or coalesce(
(perms->>'manage_access')::boolean,
false)
then
return true;
end if;
end if;
return public.can_manage_descendant(
p_membership);
end;
$$;
revoke all on function
public.can_set_clock_policies(uuid)
from public;
grant execute on function
public.can_set_clock_policies(uuid)
to authenticated;
create or replace function
public.member_clock_policies(
p_org uuid)
returns table(
membership_id uuid,
photo_policy text,
location_policy text)
language sql
stable
security definer
set search_path=public
as $$
select m.id,m.photo_policy,
m.location_policy
from public.memberships m
where m.org_id=p_org
and m.active
and (
m.user_id=auth.uid()
or public.can_set_clock_policies(m.id))
and not exists(
select 1 from public.profiles p
where p.id=m.user_id
and coalesce(p.platform_owner,false));
$$;
revoke all on function
public.member_clock_policies(uuid)
from public;
grant execute on function
public.member_clock_policies(uuid)
to authenticated;
create or replace function
public.set_member_clock_policies(
p_membership uuid,
p_photo_policy text,
p_location_policy text)
returns table(
membership_id uuid,
photo_policy text,
location_policy text)
language plpgsql
security definer
set search_path=public
as $$
begin
if p_photo_policy not in
('required','off')
or p_location_policy not in
('required','off')
then
raise exception 'bad_clock_policy';
end if;
if not public.can_set_clock_policies(
p_membership)
then
raise exception 'not_allowed';
end if;
update public.memberships
set photo_policy=p_photo_policy,
location_policy=p_location_policy
where id=p_membership;
return query
select m.id,m.photo_policy,
m.location_policy
from public.memberships m
where m.id=p_membership;
end;
$$;
revoke all on function
public.set_member_clock_policies(
uuid,text,text)
from public;
grant execute on function
public.set_member_clock_policies(
uuid,text,text)
to authenticated;
create or replace function
public.guard_clock_policies()
returns trigger
language plpgsql
security definer
set search_path=public
as $$
begin
if auth.uid() is null then
return new;
end if;
if (
old.photo_policy is distinct from
new.photo_policy
or old.location_policy is distinct from
new.location_policy)
and not public.can_set_clock_policies(
old.id)
then
raise exception 'not_allowed';
end if;
return new;
end;
$$;
drop trigger if exists
memberships_guard_clock_policies
on public.memberships;
create trigger
memberships_guard_clock_policies
before update of
photo_policy,location_policy
on public.memberships
for each row
execute function
public.guard_clock_policies();

create or replace function
public.set_org_week_start(
p_org uuid,
p_week_start int)
returns int
language plpgsql
security definer
set search_path=public
as $$
begin
if p_week_start not in (0,1,6) then
raise exception 'bad_week_start';
end if;
if public.my_role(p_org)<>'manager' then
raise exception 'not_allowed';
end if;
update public.organizations
set payroll_rules=
coalesce(payroll_rules,'{}'::jsonb)||
jsonb_build_object(
'weekStart',p_week_start)
where id=p_org;
return p_week_start;
end;
$$;
revoke all on function
public.set_org_week_start(uuid,int)
from public;
grant execute on function
public.set_org_week_start(uuid,int)
to authenticated;

create or replace function
public.attach_clock_photo(
p_record uuid,
p_action text,
p_photo_path text)
returns public.records
language plpgsql
security definer
set search_path=public
as $$
declare
r public.records;
begin
if auth.uid() is null
or p_action not in ('in','out')
or coalesce(btrim(p_photo_path),'')=''
then
raise exception 'bad_photo_attach';
end if;
select * into r
from public.records
where id=p_record
and user_id=auth.uid()
and type='shift'
for update;
if not found then
raise exception 'not_found';
end if;
if p_photo_path not like
r.org_id::text||'/'||auth.uid()::text||'/%'
then
raise exception 'bad_photo_path';
end if;
perform set_config(
'app.clock_punch','1',true);
if p_action='in' then
update public.records
set clock_in_photo_path=p_photo_path,
photo_path=coalesce(photo_path,p_photo_path)
where id=r.id
returning * into r;
else
update public.records
set clock_out_photo_path=p_photo_path,
photo_path=p_photo_path
where id=r.id
returning * into r;
end if;
return r;
end;
$$;
revoke all on function
public.attach_clock_photo(uuid,text,text)
from public;
grant execute on function
public.attach_clock_photo(uuid,text,text)
to authenticated;
notify pgrst, 'reload schema';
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
