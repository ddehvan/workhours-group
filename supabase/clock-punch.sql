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
alter table public.records
add column if not exists
manual boolean not null
default false;
alter table public.memberships
drop constraint if exists
memberships_role_check;
alter table public.memberships
add constraint memberships_role_check
check (
role in (
'manager','assistant_manager',
'sales_manager','store_manager',
'supervisor','accountant','hr',
'salesperson','warehouse_worker',
'driver','installer','employee'
)
or role like 'custom:%'
);
create or replace function
public.role_rank(p_role text)
returns int
language sql
immutable
as $$
select case p_role
when 'manager' then 0
when 'assistant_manager' then 1
when 'sales_manager' then 2
when 'store_manager' then 3
when 'supervisor' then 4
when 'accountant' then 5
when 'hr' then 6
when 'salesperson' then 7
when 'warehouse_worker' then 8
when 'driver' then 9
when 'installer' then 10
when 'employee' then 11
else 99 end;
$$;
create or replace function
public.valid_org_role(
p_org uuid,
p_role text
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
select p_role in (
'manager','assistant_manager',
'sales_manager','store_manager',
'supervisor','accountant','hr',
'salesperson','warehouse_worker',
'driver','installer','employee'
)
or exists (
select 1
from public.organization_roles r
where r.org_id = p_org
and r.role_key = p_role
);
$$;
revoke all on function
public.valid_org_role(uuid,text)
from public;
grant execute on function
public.valid_org_role(uuid,text)
to authenticated;
create or replace function
public.role_perms_org(
p_org uuid,
p_role text
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
base jsonb;
policy jsonb;
invite_roles jsonb;
begin
base := case
when p_role = 'manager' then
jsonb_build_object(
'can_invite',true,
'manage_access',true,
'edit_financial_settings',true,
'view_members',true,
'manage_members',true,
'view_reports',true,
'view_records',true,
'edit_records',true,
'delete_records',true,
'view_branches',true,
'manage_branches',true,
'export_payroll',true,
'view_invitees',true,
'view_financial_settings',true,
'view_access',true)
when p_role in (
'assistant_manager',
'sales_manager','store_manager','hr')
then jsonb_build_object(
'can_invite',
p_role = 'sales_manager',
'view_members',true,
'view_reports',true,
'view_records',true,
'edit_records',true)
when p_role = 'supervisor' then
jsonb_build_object(
'view_members',true,
'view_reports',true,
'view_records',true)
when p_role = 'accountant' then
jsonb_build_object(
'view_members',true,
'view_reports',true,
'export_payroll',true)
else coalesce((
select coalesce(
r.perms,'{}'::jsonb)
|| jsonb_build_object(
'can_invite',r.can_invite)
from public.organization_roles r
where r.org_id = p_org
and r.role_key = p_role
limit 1
),'{}'::jsonb)
end;
policy :=
public.role_permissions_policy(p_org);
if jsonb_typeof(policy -> p_role)
= 'object' then
base := base || (policy -> p_role);
end if;
select coalesce((
select s.settings -> 'inviteRoles'
from public.user_settings s
join public.memberships m
on m.user_id = s.user_id
and m.org_id = s.org_id
where s.org_id = p_org
and m.role = 'manager'
and m.active
limit 1
),'{}'::jsonb)
into invite_roles;
if p_role <> 'manager'
and jsonb_typeof(
invite_roles -> p_role) = 'boolean'
then
base := base ||
jsonb_build_object(
'can_invite',
(invite_roles ->> p_role)::boolean);
end if;
if coalesce((base ->>
'can_invite')::boolean,false)
then
base := base ||
'{"view_invitees":true}'::jsonb;
end if;
if coalesce((base ->>
'manage_members')::boolean,false)
then
base := base ||
'{"view_members":true}'::jsonb;
end if;
if coalesce((base ->>
'export_payroll')::boolean,false)
then
base := base ||
'{"view_reports":true}'::jsonb;
end if;
if coalesce((base ->>
'edit_records')::boolean,false)
or coalesce((base ->>
'delete_records')::boolean,false)
then
base := base ||
'{"view_records":true}'::jsonb;
end if;
if coalesce((base ->>
'manage_branches')::boolean,false)
then
base := base ||
'{"view_branches":true}'::jsonb;
end if;
if coalesce((base ->>
'edit_financial_settings')::boolean,
false) then
base := base ||
jsonb_build_object(
'view_financial_settings',true);
end if;
if coalesce((base ->>
'manage_access')::boolean,false)
then
base := base ||
'{"view_access":true}'::jsonb;
end if;
return base;
end;
$$;
revoke all on function
public.role_perms_org(uuid,text)
from public;
grant execute on function
public.role_perms_org(uuid,text)
to authenticated;
create or replace function
public.can_manual_clock(
p_membership uuid
)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
target public.memberships;
caller public.memberships;
perms jsonb;
begin
select * into target
from public.memberships
where id = p_membership
and active;
if not found then return false;
end if;
if exists (
select 1 from public.profiles p
where p.id = target.user_id
and p.platform_owner) then
return false;
end if;
select * into caller
from public.memberships
where org_id = target.org_id
and user_id = auth.uid()
and active;
if not found then return false;
end if;
if caller.role = 'manager' then
return true;
end if;
perms :=
public.member_perms_org(caller.id);
if caller.id = target.id then
return caller.role in (
'assistant_manager','accountant',
'hr','store_manager')
or coalesce((perms ->>
'edit_records')::boolean,false)
or coalesce((perms ->>
'manage_members')::boolean,false);
end if;
if target.role = 'manager' then
return false;
end if;
if caller.role in (
'assistant_manager','accountant','hr')
then return true;
end if;
if caller.role = 'store_manager'
and public.role_rank_org(
target.org_id,caller.role)
< public.role_rank_org(
target.org_id,target.role)
then return true;
end if;
return (
coalesce((perms ->>
'edit_records')::boolean,false)
or coalesce((perms ->>
'manage_members')::boolean,false))
and (
public.role_rank_org(
target.org_id,caller.role)
< public.role_rank_org(
target.org_id,target.role)
or public.can_manage_descendant(
target.id));
end;
$$;
revoke all on function
public.can_manual_clock(uuid)
from public;
grant execute on function
public.can_manual_clock(uuid)
to authenticated;
create or replace function
public.manual_clock_employees(
p_org uuid
)
returns table (
membership_id uuid,
user_id uuid,
name text,
email text,
role text
)
language sql
stable
security definer
set search_path = public
as $$
select m.id,m.user_id,
coalesce(nullif(trim(concat_ws(
' ',p.first_name,p.last_name)),''),
p.display_name,e.email,''),
coalesce(e.email,''),m.role
from public.memberships m
left join public.profiles p
on p.id = m.user_id
left join lateral (
select ue.email
from public.user_emails ue
where ue.user_id = m.user_id
order by ue.is_primary desc
limit 1
) e on true
where m.org_id = p_org
and m.active
and public.can_manual_clock(m.id)
order by public.role_rank(m.role),3;
$$;
revoke all on function
public.manual_clock_employees(uuid)
from public;
grant execute on function
public.manual_clock_employees(uuid)
to authenticated;
create or replace function
public.save_manual_clock(
p_membership uuid,
p_branch uuid,
p_date date,
p_in text,
p_out text
)
returns public.records
language plpgsql
security definer
set search_path = public
as $$
declare
target public.memberships;
org_row public.organizations;
tz text;
tin timestamptz;
tout timestamptz;
row_out public.records;
begin
if not public.can_manual_clock(
p_membership) then
raise exception 'not_allowed';
end if;
select * into target
from public.memberships
where id = p_membership;
select * into org_row
from public.organizations
where id = target.org_id;
if coalesce(org_row.blocked,false)
then raise exception 'org_blocked';
end if;
if p_branch is not null
and not exists (
select 1 from public.branches b
where b.id = p_branch
and b.org_id = target.org_id)
then raise exception 'bad_branch';
end if;
if p_date is null
or p_in !~ '^[0-9]{1,2}:[0-9]{2}$'
or p_out !~ '^[0-9]{1,2}:[0-9]{2}$'
then raise exception 'bad_punch_time';
end if;
tz := coalesce(
nullif(org_row.timezone,''),
'America/Toronto');
tin := (p_date + p_in::time)
at time zone tz;
tout := (p_date + p_out::time)
at time zone tz;
if tout <= tin then
tout := tout + interval '1 day';
end if;
perform set_config(
'app.manual_clock','1',true);
insert into public.records (
client_id,org_id,user_id,branch_id,
type,record_date,hours,clock_in,
clock_out,punched_at,manual)
values (
'manual:' || gen_random_uuid()::text,
target.org_id,target.user_id,p_branch,
'shift',p_date,
round((extract(epoch from
(tout - tin)) / 3600)::numeric,4),
tin,tout,tin,true)
returning * into row_out;
return row_out;
end;
$$;
revoke all on function
public.save_manual_clock(
uuid,uuid,date,text,text)
from public;
grant execute on function
public.save_manual_clock(
uuid,uuid,date,text,text)
to authenticated;
create or replace function
public.save_own_sale(
p_id uuid,
p_org uuid,
p_branch uuid,
p_date date,
p_invoice text,
p_amount numeric,
p_cash boolean
)
returns public.records
language plpgsql
security definer
set search_path = public
as $$
declare
row_out public.records;
begin
if auth.uid() is null
or not exists (
select 1 from public.memberships m
where m.org_id = p_org
and m.user_id = auth.uid()
and m.active)
then raise exception 'not_allowed';
end if;
if p_branch is not null
and not exists (
select 1 from public.branches b
where b.id = p_branch
and b.org_id = p_org)
then raise exception 'bad_branch';
end if;
if p_date is null
or p_amount is null
or p_amount < 0
then raise exception 'bad_sale';
end if;
perform set_config(
'app.own_sale','1',true);
if p_id is null then
insert into public.records (
client_id,org_id,user_id,branch_id,
type,record_date,amount,cash,invoice)
values (
'sale:' || gen_random_uuid()::text,
p_org,auth.uid(),p_branch,'sale',
p_date,p_amount,coalesce(p_cash,false),
coalesce(p_invoice,''))
returning * into row_out;
else
update public.records
set branch_id = p_branch,
record_date = p_date,
amount = p_amount,
cash = coalesce(p_cash,false),
invoice = coalesce(p_invoice,'')
where id = p_id
and org_id = p_org
and user_id = auth.uid()
and type = 'sale'
returning * into row_out;
if not found then
raise exception 'not_allowed';
end if;
end if;
return row_out;
end;
$$;
revoke all on function
public.save_own_sale(
uuid,uuid,uuid,date,text,numeric,boolean)
from public;
grant execute on function
public.save_own_sale(
uuid,uuid,uuid,date,text,numeric,boolean)
to authenticated;
create or replace function
public.delete_own_sale(p_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
perform set_config(
'app.own_sale','1',true);
delete from public.records
where id = p_id
and user_id = auth.uid()
and type = 'sale';
return found;
end;
$$;
revoke all on function
public.delete_own_sale(uuid)
from public;
grant execute on function
public.delete_own_sale(uuid)
to authenticated;
create or replace function
public.guard_shift_sale_records()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
target_id uuid;
begin
if auth.uid() is null then
return coalesce(new,old);
end if;
if tg_op = 'DELETE' then
if old.type = 'shift'
and coalesce(current_setting(
'app.manual_clock',true),'') <> '1'
and coalesce(current_setting(
'app.clock_punch',true),'') <> '1'
then
select m.id into target_id
from public.memberships m
where m.org_id = old.org_id
and m.user_id = old.user_id
and m.active limit 1;
if target_id is null
or not public.can_manual_clock(
target_id)
then raise exception 'not_allowed';
end if;
end if;
if old.type = 'sale'
and old.user_id <> auth.uid()
and coalesce(current_setting(
'app.own_sale',true),'') <> '1'
then raise exception 'not_allowed';
end if;
return old;
end if;
if new.type = 'shift'
and coalesce(current_setting(
'app.manual_clock',true),'') <> '1'
and coalesce(current_setting(
'app.clock_punch',true),'') <> '1'
then
select m.id into target_id
from public.memberships m
where m.org_id = new.org_id
and m.user_id = new.user_id
and m.active limit 1;
if target_id is null
or not public.can_manual_clock(
target_id)
then raise exception 'not_allowed';
end if;
end if;
if new.type = 'sale'
and new.user_id <> auth.uid()
and coalesce(current_setting(
'app.own_sale',true),'') <> '1'
then raise exception 'not_allowed';
end if;
return new;
end;
$$;
drop trigger if exists
records_guard_shift_sale
on public.records;
create trigger
records_guard_shift_sale
before insert or update or delete
on public.records
for each row execute function
public.guard_shift_sale_records();

notify pgrst,'reload schema';
commit;
begin;
alter table public.records
add column if not exists
manual boolean not null
default false;
alter table public.memberships
drop constraint if exists
memberships_role_check;
alter table public.memberships
add constraint memberships_role_check
check (
role in (
'manager',
'assistant_manager',
'sales_manager',
'store_manager',
'supervisor',
'accountant','hr',
'salesperson',
'warehouse_worker',
'driver','installer',
'employee'
)
or role like 'custom:%'
);
create or replace function
public.role_rank(p_role text)
returns int
language sql
immutable
as $$
select case p_role
when 'manager' then 0
when 'assistant_manager' then 1
when 'sales_manager' then 2
when 'store_manager' then 3
when 'supervisor' then 4
when 'accountant' then 5
when 'hr' then 6
when 'salesperson' then 7
when 'warehouse_worker' then 8
when 'driver' then 9
when 'installer' then 10
when 'employee' then 11
else 99 end;
$$;
create or replace function
public.valid_org_role(
p_org uuid,
p_role text
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
select p_role in (
'manager',
'assistant_manager',
'sales_manager',
'store_manager',
'supervisor',
'accountant','hr',
'salesperson',
'warehouse_worker',
'driver','installer',
'employee'
)
or exists (
select 1
from public.organization_roles r
where r.org_id = p_org
and r.role_key = p_role
);
$$;
revoke all on function
public.valid_org_role(uuid,text)
from public;
grant execute on function
public.valid_org_role(uuid,text)
to authenticated;
create or replace function
public.role_perms_org(
p_org uuid,
p_role text
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
base jsonb;
policy jsonb;
invite_roles jsonb;
begin
base := case
when p_role = 'manager' then
jsonb_build_object(
'can_invite',true,
'manage_access',true,
'edit_financial_settings',true,
'view_members',true,
'manage_members',true,
'view_reports',true,
'view_records',true,
'edit_records',true,
'delete_records',true,
'view_branches',true,
'manage_branches',true,
'export_payroll',true,
'view_invitees',true,
'view_financial_settings',true,
'view_access',true)
when p_role in (
'assistant_manager',
'sales_manager','store_manager','hr')
then jsonb_build_object(
'can_invite',
p_role = 'sales_manager',
'view_members',true,
'view_reports',true,
'view_records',true,
'edit_records',true)
when p_role = 'supervisor' then
jsonb_build_object(
'view_members',true,
'view_reports',true,
'view_records',true)
when p_role = 'accountant' then
jsonb_build_object(
'view_members',true,
'view_reports',true,
'export_payroll',true)
else coalesce((
select coalesce(
r.perms,'{}'::jsonb)
|| jsonb_build_object(
'can_invite',r.can_invite)
from public.organization_roles r
where r.org_id = p_org
and r.role_key = p_role
limit 1
),'{}'::jsonb)
end;
policy :=
public.role_permissions_policy(p_org);
if jsonb_typeof(policy -> p_role)
= 'object' then
base := base || (policy -> p_role);
end if;
select coalesce((
select s.settings -> 'inviteRoles'
from public.user_settings s
join public.memberships m
on m.user_id = s.user_id
and m.org_id = s.org_id
where s.org_id = p_org
and m.role = 'manager'
and m.active
limit 1
),'{}'::jsonb)
into invite_roles;
if p_role <> 'manager'
and jsonb_typeof(
invite_roles -> p_role) = 'boolean'
then
base := base ||
jsonb_build_object(
'can_invite',
(invite_roles ->> p_role)::boolean);
end if;
if coalesce((base ->>
'can_invite')::boolean,false)
then
base := base ||
'{"view_invitees":true}'::jsonb;
end if;
if coalesce((base ->>
'manage_members')::boolean,false)
then
base := base ||
'{"view_members":true}'::jsonb;
end if;
if coalesce((base ->>
'export_payroll')::boolean,false)
then
base := base ||
'{"view_reports":true}'::jsonb;
end if;
if coalesce((base ->>
'edit_records')::boolean,false)
or coalesce((base ->>
'delete_records')::boolean,false)
then
base := base ||
'{"view_records":true}'::jsonb;
end if;
if coalesce((base ->>
'manage_branches')::boolean,false)
then
base := base ||
'{"view_branches":true}'::jsonb;
end if;
if coalesce((base ->>
'edit_financial_settings')::boolean,
false) then
base := base ||
jsonb_build_object(
'view_financial_settings',true);
end if;
if coalesce((base ->>
'manage_access')::boolean,false)
then
base := base ||
'{"view_access":true}'::jsonb;
end if;
return base;
end;
$$;
revoke all on function
public.role_perms_org(uuid,text)
from public;
grant execute on function
public.role_perms_org(uuid,text)
to authenticated;
create or replace function
public.manual_clock_closed(
p_org uuid,
p_date date
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
select exists (
select 1
from public.closed_months c
where c.org_id = p_org
and c.month = to_char(
p_date, 'YYYY-MM')
) and public.my_role(p_org)
not in (
'manager', 'sales_manager');
$$;
revoke all on function
public.manual_clock_closed(
uuid, date)
from public;
grant execute on function
public.manual_clock_closed(
uuid, date)
to authenticated;
create or replace function
public.can_manual_clock(
p_membership uuid
)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
target public.memberships;
caller public.memberships;
perms jsonb;
begin
select * into target
from public.memberships
where id = p_membership
and active;
if not found then return false;
end if;
if exists (
select 1 from public.profiles p
where p.id = target.user_id
and p.platform_owner) then
return false;
end if;
select * into caller
from public.memberships
where org_id = target.org_id
and user_id = auth.uid()
and active;
if not found then return false;
end if;
if caller.role = 'manager' then
return true;
end if;
perms :=
public.member_perms_org(caller.id);
if caller.id = target.id then
return caller.role in (
'assistant_manager',
'accountant','hr',
'store_manager')
or coalesce((perms ->>
'edit_records')::boolean,false)
or coalesce((perms ->>
'manage_members')::boolean,false);
end if;
if target.role = 'manager' then
return false;
end if;
if caller.role in (
'assistant_manager',
'accountant','hr')
then return true;
end if;
if caller.role = 'store_manager'
and public.role_rank_org(
target.org_id,caller.role)
< public.role_rank_org(
target.org_id,target.role)
then return true;
end if;
return (
coalesce((perms ->>
'edit_records')::boolean,false)
or coalesce((perms ->>
'manage_members')::boolean,false))
and (
public.role_rank_org(
target.org_id,caller.role)
< public.role_rank_org(
target.org_id,target.role)
or public.can_manage_descendant(
target.id));
end;
$$;
revoke all on function
public.can_manual_clock(uuid)
from public;
grant execute on function
public.can_manual_clock(uuid)
to authenticated;
create or replace function
public.manual_clock_employees(
p_org uuid
)
returns table (
membership_id uuid,
user_id uuid,
name text,
email text,
role text
)
language sql
stable
security definer
set search_path = public
as $$
select m.id,m.user_id,
coalesce(nullif(trim(concat_ws(
' ',p.first_name,p.last_name)),''),
p.display_name,e.email,''),
coalesce(e.email,''),m.role
from public.memberships m
left join public.profiles p
on p.id = m.user_id
left join lateral (
select ue.email
from public.user_emails ue
where ue.user_id = m.user_id
order by ue.is_primary desc
limit 1
) e on true
where m.org_id = p_org
and m.active
and public.can_manual_clock(m.id)
order by public.role_rank(m.role),3;
$$;
revoke all on function
public.manual_clock_employees(uuid)
from public;
grant execute on function
public.manual_clock_employees(uuid)
to authenticated;
create or replace function
public.save_manual_clock(
p_membership uuid,
p_branch uuid,
p_date date,
p_in text,
p_out text
)
returns public.records
language plpgsql
security definer
set search_path = public
as $$
declare
target public.memberships;
org_row public.organizations;
tz text;
tin timestamptz;
tout timestamptz;
row_out public.records;
begin
if not public.can_manual_clock(
p_membership) then
raise exception 'not_allowed';
end if;
select * into target
from public.memberships
where id = p_membership;
select * into org_row
from public.organizations
where id = target.org_id;
if coalesce(org_row.blocked,false)
then raise exception 'org_blocked';
end if;
if p_branch is not null
and not exists (
select 1 from public.branches b
where b.id = p_branch
and b.org_id = target.org_id)
then raise exception 'bad_branch';
end if;
if exists (
select 1
from public.membership_branches mb
where mb.membership_id = target.id)
and not exists (
select 1
from public.membership_branches mb
where mb.membership_id = target.id
and mb.branch_id = p_branch)
then raise exception 'bad_branch';
end if;
if exists (
select 1
from public.memberships cm
join public.membership_branches mb
on mb.membership_id = cm.id
where cm.org_id = target.org_id
and cm.user_id = auth.uid()
and cm.active
and cm.role <> 'manager')
and not exists (
select 1
from public.memberships cm
join public.membership_branches mb
on mb.membership_id = cm.id
where cm.org_id = target.org_id
and cm.user_id = auth.uid()
and cm.active
and mb.branch_id = p_branch)
then raise exception 'bad_branch';
end if;
if p_date is not null
and public.manual_clock_closed(
target.org_id, p_date)
then raise exception 'month_closed';
end if;
if p_date is null
or p_in !~ '^[0-9]{1,2}:[0-9]{2}$'
or p_out !~ '^[0-9]{1,2}:[0-9]{2}$'
then raise exception 'bad_punch_time';
end if;
tz := coalesce(
nullif(org_row.timezone,''),
'America/Toronto');
tin := (p_date + p_in::time)
at time zone tz;
tout := (p_date + p_out::time)
at time zone tz;
if tout <= tin then
tout := tout + interval '1 day';
end if;
perform set_config(
'app.manual_clock','1',true);
insert into public.records (
client_id,org_id,user_id,branch_id,
type,record_date,hours,clock_in,
clock_out,punched_at,manual)
values (
'manual:' || gen_random_uuid()::text,
target.org_id,target.user_id,p_branch,
'shift',p_date,
round((extract(epoch from
(tout - tin)) / 3600)::numeric,4),
tin,tout,tin,true)
returning * into row_out;
return row_out;
end;
$$;
revoke all on function
public.save_manual_clock(
uuid,uuid,date,text,text)
from public;
grant execute on function
public.save_manual_clock(
uuid,uuid,date,text,text)
to authenticated;
create or replace function
public.guard_shift_sale_records()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
target_id uuid;
begin
if auth.uid() is null then
return coalesce(new,old);
end if;
if tg_op = 'DELETE' then
if old.type = 'shift'
and (coalesce(old.manual,false)
or old.user_id <> auth.uid())
and coalesce(current_setting(
'app.manual_clock',true),'') <> '1'
and coalesce(current_setting(
'app.clock_punch',true),'') <> '1'
then
select m.id into target_id
from public.memberships m
where m.org_id = old.org_id
and m.user_id = old.user_id
and m.active limit 1;
if target_id is null
or not public.can_manual_clock(
target_id)
then raise exception 'not_allowed';
end if;
end if;
if old.type = 'sale'
and old.user_id <> auth.uid()
and coalesce(current_setting(
'app.own_sale',true),'') <> '1'
then raise exception 'not_allowed';
end if;
return old;
end if;
if new.type = 'shift'
and (coalesce(new.manual,false)
or new.user_id <> auth.uid()
or (tg_op = 'UPDATE'
and coalesce(old.manual,false)))
and coalesce(current_setting(
'app.manual_clock',true),'') <> '1'
and coalesce(current_setting(
'app.clock_punch',true),'') <> '1'
then
select m.id into target_id
from public.memberships m
where m.org_id = new.org_id
and m.user_id = new.user_id
and m.active limit 1;
if target_id is null
or not public.can_manual_clock(
target_id)
then raise exception 'not_allowed';
end if;
end if;
if new.type = 'sale'
and new.user_id <> auth.uid()
and coalesce(current_setting(
'app.own_sale',true),'') <> '1'
then raise exception 'not_allowed';
end if;
return new;
end;
$$;
drop trigger if exists
records_guard_shift_sale
on public.records;
create trigger
records_guard_shift_sale
before insert or update or delete
on public.records
for each row execute function
public.guard_shift_sale_records();

notify pgrst, 'reload schema';
commit;
