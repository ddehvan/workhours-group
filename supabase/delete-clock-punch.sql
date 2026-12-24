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
