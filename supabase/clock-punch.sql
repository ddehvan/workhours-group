begin;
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
d double precision;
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
where org_id=p_org) then
raise exception 'branch_required';
end if;
if m.location_policy<>'off'
and (p_lat is null or p_lng is null)
then
raise exception 'location_required';
end if;
if p_branch is not null
and b.lat is not null
and b.lng is not null
and p_lat is not null
and p_lng is not null
and not m.remote_punch then
d:=6371000*acos(least(1,greatest(-1,
sin(radians(b.lat))*sin(radians(p_lat))+
cos(radians(b.lat))*cos(radians(p_lat))*
cos(radians(p_lng-b.lng)))));
if d>coalesce(b.radius_m,300) then
raise exception 'outside_branch_radius';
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
alter table public.records
add column if not exists
recurring boolean not null
default false;
create or replace function
public.can_manage_pay_items(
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
if caller.user_id=target.user_id then
return false;
end if;
if caller.role='accountant'
and target.role<>'manager' then
return true;
end if;
perms:=public.member_perms_org(caller.id);
if (
coalesce(
(perms->>'edit_financial_settings')
::boolean,false)
or coalesce(
(perms->>'edit_records')::boolean,false)
or coalesce(
(perms->>'manage_members')::boolean,false))
and (
public.role_rank(caller.role)<
public.role_rank(target.role)
or public.can_manage_descendant(
target.id))
then
return true;
end if;
return false;
end;
$$;
revoke all on function
public.can_manage_pay_items(uuid)
from public;
grant execute on function
public.can_manage_pay_items(uuid)
to authenticated;
create or replace function
public.list_pay_items(p_org uuid)
returns table(
id uuid,
membership_id uuid,
user_id uuid,
type text,
title text,
amount numeric,
record_date date,
recurring boolean)
language sql
stable
security definer
set search_path=public
as $$
select r.id,m.id,r.user_id,r.type,
r.title,r.amount,r.record_date,
r.recurring
from public.records r
join public.memberships m
on m.org_id=r.org_id
and m.user_id=r.user_id
and m.active
where r.org_id=p_org
and r.type in ('deduction','addition')
and public.can_manage_pay_items(m.id)
order by r.record_date desc,r.title;
$$;
revoke all on function
public.list_pay_items(uuid)
from public;
grant execute on function
public.list_pay_items(uuid)
to authenticated;
create or replace function
public.save_pay_item(
p_id uuid,
p_membership uuid,
p_type text,
p_title text,
p_amount numeric,
p_date date,
p_recurring boolean)
returns uuid
language plpgsql
security definer
set search_path=public
as $$
declare
target public.memberships;
saved uuid;
begin
if p_type not in
('deduction','addition')
or coalesce(btrim(p_title),'')=''
or p_amount is null
or p_amount<0
or p_date is null
then
raise exception 'bad_pay_item';
end if;
if not public.can_manage_pay_items(
p_membership)
then
raise exception 'not_allowed';
end if;
select * into target
from public.memberships
where id=p_membership;
if p_id is null then
insert into public.records(
client_id,org_id,user_id,type,
record_date,amount,title,recurring)
values(
'pay:'||gen_random_uuid()::text,
target.org_id,target.user_id,p_type,
p_date,p_amount,btrim(p_title),
coalesce(p_recurring,false))
returning id into saved;
else
update public.records
set type=p_type,title=btrim(p_title),
amount=p_amount,record_date=p_date,
recurring=coalesce(p_recurring,false)
where id=p_id
and org_id=target.org_id
and user_id=target.user_id
and type in ('deduction','addition')
returning id into saved;
if saved is null then
raise exception 'not_found';
end if;
end if;
return saved;
end;
$$;
revoke all on function
public.save_pay_item(
uuid,uuid,text,text,numeric,date,boolean)
from public;
grant execute on function
public.save_pay_item(
uuid,uuid,text,text,numeric,date,boolean)
to authenticated;
create or replace function
public.delete_pay_item(p_id uuid)
returns void
language plpgsql
security definer
set search_path=public
as $$
declare
target_id uuid;
begin
select m.id into target_id
from public.records r
join public.memberships m
on m.org_id=r.org_id
and m.user_id=r.user_id
where r.id=p_id
and r.type in ('deduction','addition');
if target_id is null
or not public.can_manage_pay_items(
target_id)
then
raise exception 'not_allowed';
end if;
delete from public.records
where id=p_id;
end;
$$;
revoke all on function
public.delete_pay_item(uuid)
from public;
grant execute on function
public.delete_pay_item(uuid)
to authenticated;
create or replace function
public.guard_pay_items()
returns trigger
language plpgsql
security definer
set search_path=public
as $$
declare
target_id uuid;
row_org uuid;
row_user uuid;
row_type text;
begin
if auth.uid() is null then
return coalesce(new,old);
end if;
if tg_op='DELETE' then
row_org:=old.org_id;
row_user:=old.user_id;
row_type:=old.type;
else
row_org:=new.org_id;
row_user:=new.user_id;
row_type:=new.type;
end if;
if row_type not in
('deduction','addition')
and not (
tg_op='UPDATE'
and old.type in
('deduction','addition'))
then
return coalesce(new,old);
end if;
select id into target_id
from public.memberships
where org_id=row_org
and user_id=row_user
and active;
if target_id is null
or not public.can_manage_pay_items(
target_id)
then
raise exception 'not_allowed';
end if;
return coalesce(new,old);
end;
$$;
drop trigger if exists
records_guard_pay_items
on public.records;
create trigger
records_guard_pay_items
before insert or update or delete
on public.records
for each row
execute function
public.guard_pay_items();
notify pgrst,'reload schema';
commit;
