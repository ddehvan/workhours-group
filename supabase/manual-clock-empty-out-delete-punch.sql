-- 5.97 (Davoud Dec 31): empty clock-out allowed after warning
-- (clock-in always required); delete each punch separately;
-- owner members/branches carry pay_period for the exact
-- manager period filter. Run once in Supabase SQL Editor.
begin;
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
or (p_out is not null and p_out <> ''
and p_out !~ '^[0-9]{1,2}:[0-9]{2}$')
then raise exception 'bad_punch_time';
end if;
tz := coalesce(
nullif(org_row.timezone,''),
'America/Toronto');
tin := (p_date + p_in::time)
at time zone tz;
if p_out is null or p_out = '' then
tout := null;
else
tout := (p_date + p_out::time)
at time zone tz;
if tout <= tin then
tout := tout + interval '1 day';
end if;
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
case when tout is null then null else
round((extract(epoch from
(tout - tin)) / 3600)::numeric,4) end,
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
or (p_out is not null and p_out <> ''
and p_out !~ '^[0-9]{1,2}:[0-9]{2}$')
then raise exception 'bad_punch_time';
end if;
tz := coalesce(
nullif(org_row.timezone,''),
'America/Toronto');
tin := (p_date + p_in::time)
at time zone tz;
if p_out is null or p_out = '' then
tout := null;
else
tout := (p_date + p_out::time)
at time zone tz;
if tout <= tin then
tout := tout + interval '1 day';
end if;
end if;
perform set_config(
'app.manual_clock','1',true);
update public.records
set user_id = target.user_id,
branch_id = p_branch,
record_date = p_date,
hours = case when tout is null then null else
round((extract(epoch from
(tout - tin)) / 3600)::numeric,4) end,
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

create or replace function public.delete_clock_punch(
p_id uuid, p_kind text)
returns uuid
language plpgsql security definer set search_path = public as $$
declare old_row public.records; old_member uuid;
begin
if p_kind not in ('in','out') then
raise exception 'bad_punch_kind'; end if;
select * into old_row from public.records
where id = p_id and type = 'shift' for update;
if not found then raise exception 'not_found'; end if;
select m.id into old_member from public.memberships m
where m.org_id = old_row.org_id
and m.user_id = old_row.user_id and m.active limit 1;
if not public.is_owner() and (old_member is null
or not public.can_manual_clock(old_member)) then
raise exception 'not_allowed'; end if;
if exists (select 1 from public.organizations o
where o.id = old_row.org_id
and coalesce(o.blocked,false)) then
raise exception 'org_blocked'; end if;
if public.manual_clock_closed(old_row.org_id,
old_row.record_date) then
raise exception 'month_closed'; end if;
perform set_config('app.manual_clock','1',true);
if (p_kind = 'in' and old_row.clock_out is null)
or (p_kind = 'out' and old_row.clock_in is null) then
delete from public.records where id = p_id;
return p_id;
end if;
if p_kind = 'in' then
update public.records set clock_in = null, hours = null,
clock_in_photo_path = null, clock_in_lat = null,
clock_in_lng = null, punched_at = clock_out
where id = p_id;
else
update public.records set clock_out = null, hours = null,
clock_out_photo_path = null, clock_out_lat = null,
clock_out_lng = null, punched_at = clock_in
where id = p_id;
end if;
return p_id;
end;
$$;
revoke all on function public.delete_clock_punch(uuid,text)
from public;
grant execute on function public.delete_clock_punch(uuid,text)
to authenticated;

drop function if exists public.owner_clock_branches(uuid);
create function public.owner_clock_branches(p_org uuid)
returns table (id uuid, name text, address text,
lat double precision, lng double precision,
default_language text, timezone text, pay_period jsonb)
language sql stable security definer set search_path = public as $$
select b.id, b.name, b.address, b.lat, b.lng,
b.default_language, b.timezone, b.pay_period
from public.branches b
where b.org_id = p_org and public.is_owner()
order by b.name;
$$;
revoke all on function public.owner_clock_branches(uuid) from public;
grant execute on function public.owner_clock_branches(uuid)
to authenticated;
drop function if exists public.owner_clock_members(uuid);
create function public.owner_clock_members(p_org uuid)
returns table (membership_id uuid, user_id uuid, name text,
email text, role text, branch_ids uuid[], pay_period jsonb)
language sql stable security definer set search_path = public as $$
select m.id, m.user_id,
coalesce(nullif(trim(concat_ws(' ', p.first_name, p.last_name)), ''),
p.display_name, e.email, ''),
coalesce(e.email, ''), m.role,
coalesce((select array_agg(mb.branch_id)
from public.membership_branches mb
where mb.membership_id = m.id), '{}'::uuid[]),
m.pay_settings -> 'payPeriod'
from public.memberships m
left join public.profiles p on p.id = m.user_id
left join lateral (
select ue.email from public.user_emails ue
where ue.user_id = m.user_id
order by ue.is_primary desc limit 1) e on true
where m.org_id = p_org and m.active and public.is_owner()
order by public.role_rank(m.role), 3;
$$;
revoke all on function public.owner_clock_members(uuid) from public;
grant execute on function public.owner_clock_members(uuid)
to authenticated;
notify pgrst, 'reload schema';
commit;
