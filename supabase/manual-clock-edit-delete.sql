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

begin;
drop function if exists
public.delete_clock_punch(
uuid,text);
create function
public.delete_clock_punch(
p_id uuid,
p_side text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
old_row public.records;
old_member uuid;
org_row public.organizations;
tz text;
begin
perform set_config(
'lock_timeout','5s',true);
perform set_config(
'statement_timeout','10s',true);
if p_side not in ('in','out')
then raise exception
'bad_clock_action';
end if;
select * into old_row
from public.records
where id = p_id
and type = 'shift'
for update;
if not found then
raise exception 'not_found';
end if;
if (p_side = 'in'
and old_row.clock_in is null)
or (p_side = 'out'
and old_row.clock_out is null)
then raise exception 'not_found';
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
select * into org_row
from public.organizations
where id = old_row.org_id;
if coalesce(org_row.blocked,false)
then raise exception 'org_blocked';
end if;
if public.manual_clock_closed(
old_row.org_id,
old_row.record_date)
then raise exception 'month_closed';
end if;
perform set_config(
'app.manual_clock','1',true);
if p_side = 'in'
and old_row.clock_out is null
then
delete from public.records
where id = p_id
and type = 'shift';
return p_id;
end if;
if p_side = 'out'
and old_row.clock_in is null
then
delete from public.records
where id = p_id
and type = 'shift';
return p_id;
end if;
tz := coalesce(
nullif(org_row.timezone,''),
'America/Toronto');
if p_side = 'in' then
update public.records
set record_date =
(old_row.clock_out
at time zone tz)::date,
hours = null,
clock_in = null,
clock_in_client_id = null,
clock_in_photo_path = null,
clock_in_lat = null,
clock_in_lng = null,
client_id =
old_row.clock_out_client_id,
photo_path =
old_row.clock_out_photo_path,
lat = old_row.clock_out_lat,
lng = old_row.clock_out_lng,
punched_at = old_row.clock_out
where id = p_id
and type = 'shift';
else
update public.records
set hours = null,
clock_out = null,
clock_out_client_id = null,
clock_out_photo_path = null,
clock_out_lat = null,
clock_out_lng = null,
client_id =
old_row.clock_in_client_id,
photo_path =
old_row.clock_in_photo_path,
lat = old_row.clock_in_lat,
lng = old_row.clock_in_lng,
punched_at = old_row.clock_in
where id = p_id
and type = 'shift';
end if;
return p_id;
end;
$$;
revoke all on function
public.delete_clock_punch(
uuid,text)
from public;
grant execute on function
public.delete_clock_punch(
uuid,text)
to authenticated;
notify pgrst, 'reload schema';
commit;
