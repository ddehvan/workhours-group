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
if auth.uid() is null or coalesce(current_setting('app.delete_user',true),'')='1' then return coalesce(new,old);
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

begin;
drop function if exists
public.list_manual_clock(uuid);
create function
public.list_manual_clock(
p_org uuid
)
returns table (
id uuid,
membership_id uuid,
user_id uuid,
name text,
email text,
role text,
branch_id uuid,
branch_name text,
record_date date,
clock_in timestamptz,
clock_out timestamptz,
hours numeric,
manual boolean
)
language sql
stable
security definer
set search_path = public
as $$
select r.id,m.id,r.user_id,
coalesce(nullif(trim(concat_ws(
' ',p.first_name,p.last_name)),''),
p.display_name,e.email,''),
coalesce(e.email,''),m.role,
r.branch_id,coalesce(b.name,''),
r.record_date,r.clock_in,
r.clock_out,r.hours,
coalesce(r.manual,false)
from public.records r
join public.memberships m
on m.org_id = r.org_id
and m.user_id = r.user_id
and m.active
left join public.profiles p
on p.id = r.user_id
left join lateral (
select ue.email
from public.user_emails ue
where ue.user_id = r.user_id
order by ue.is_primary desc
limit 1
) e on true
left join public.branches b
on b.id = r.branch_id
where r.org_id = p_org
and r.type = 'shift'
and public.can_manual_clock(m.id)
order by r.record_date desc,
r.clock_in desc
limit 200;
$$;
revoke all on function
public.list_manual_clock(uuid)
from public;
grant execute on function
public.list_manual_clock(uuid)
to authenticated;
drop function if exists
public.update_manual_clock(
uuid,uuid,uuid,date,text,text);
create function
public.update_manual_clock(
p_id uuid,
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
old_row public.records;
old_member uuid;
target public.memberships;
org_row public.organizations;
tz text;
tin timestamptz;
tout timestamptz;
row_out public.records;
begin
select * into old_row
from public.records
where id = p_id
and type = 'shift';
if not found then
raise exception 'not_found';
end if;
select m.id into old_member
from public.memberships m
where m.org_id = old_row.org_id
and m.user_id = old_row.user_id
and m.active
limit 1;
if old_member is null
or not public.can_manual_clock(
old_member)
or not public.can_manual_clock(
p_membership) then
raise exception 'not_allowed';
end if;
select * into target
from public.memberships
where id = p_membership;
if target.org_id <>
old_row.org_id then
raise exception 'not_allowed';
end if;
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
if public.manual_clock_closed(
target.org_id,old_row.record_date)
or public.manual_clock_closed(
target.org_id,p_date)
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
update public.records
set user_id = target.user_id,
branch_id = p_branch,
record_date = p_date,
hours = round((extract(epoch from
(tout - tin)) / 3600)::numeric,4),
clock_in = tin,
clock_out = tout,
punched_at = tin,
manual = true
where id = p_id
and type = 'shift'
returning * into row_out;
if not found then
raise exception 'not_found';
end if;
return row_out;
end;
$$;
revoke all on function
public.update_manual_clock(
uuid,uuid,uuid,date,text,text)
from public;
grant execute on function
public.update_manual_clock(
uuid,uuid,uuid,date,text,text)
to authenticated;
drop function if exists
public.delete_manual_clock(uuid);
create function
public.delete_manual_clock(
p_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
old_row public.records;
old_member uuid;
deleted_id uuid;
begin
select * into old_row
from public.records
where id = p_id
and type = 'shift';
if not found then
raise exception 'not_found';
end if;
select m.id into old_member
from public.memberships m
where m.org_id = old_row.org_id
and m.user_id = old_row.user_id
and m.active
limit 1;
if old_member is null
or not public.can_manual_clock(
old_member) then
raise exception 'not_allowed';
end if;
if exists (
select 1
from public.organizations o
where o.id = old_row.org_id
and coalesce(o.blocked,false))
then raise exception 'org_blocked';
end if;
if public.manual_clock_closed(
old_row.org_id,
old_row.record_date)
then raise exception 'month_closed';
end if;
perform set_config(
'app.manual_clock','1',true);
delete from public.records
where id = p_id
and type = 'shift'
returning id into deleted_id;
if deleted_id is null then
raise exception 'not_found';
end if;
return deleted_id;
end;
$$;
revoke all on function
public.delete_manual_clock(uuid)
from public;
grant execute on function
public.delete_manual_clock(uuid)
to authenticated;
notify pgrst, 'reload schema';
commit;
