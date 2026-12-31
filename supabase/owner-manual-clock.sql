begin;
create or replace function public.owner_clock_members(p_org uuid)
returns table (membership_id uuid, user_id uuid, name text,
email text, role text)
language sql stable security definer set search_path = public as $$
select m.id, m.user_id,
coalesce(nullif(trim(concat_ws(' ', p.first_name, p.last_name)), ''),
p.display_name, e.email, ''),
coalesce(e.email, ''), m.role
from public.memberships m
left join public.profiles p on p.id = m.user_id
left join lateral (
select ue.email from public.user_emails ue
where ue.user_id = m.user_id
order by ue.is_primary desc limit 1) e on true
where m.org_id = p_org and m.active
and public.is_owner()
order by public.role_rank(m.role), 3;
$$;
revoke all on function public.owner_clock_members(uuid) from public;
grant execute on function public.owner_clock_members(uuid)
to authenticated;

create or replace function public.owner_clock_records(
p_org uuid, p_user uuid)
returns table (id uuid, org_id uuid, user_id uuid, branch_id uuid,
record_date date, clock_in timestamptz, clock_out timestamptz,
clock_in_photo_path text, clock_in_lat double precision,
clock_in_lng double precision, lat double precision,
lng double precision, branch_name text, branch_address text,
branch_language text, branch_timezone text, org_name text,
org_language text, org_timezone text)
language sql stable security definer set search_path = public as $$
select r.id, r.org_id, r.user_id, r.branch_id, r.record_date,
r.clock_in, r.clock_out, r.clock_in_photo_path,
r.clock_in_lat, r.clock_in_lng, r.lat, r.lng,
b.name, b.address, b.default_language, b.timezone,
o.name,
coalesce(o.payroll_rules->>'sharedLanguage',o.payroll_rules->>'organizationLanguage'),
o.timezone
from public.records r
join public.organizations o on o.id = r.org_id
left join public.branches b on b.id = r.branch_id
where r.org_id = p_org and r.user_id = p_user
and r.type = 'shift' and public.is_owner()
order by r.record_date desc, r.clock_in desc
limit 60;
$$;
revoke all on function public.owner_clock_records(uuid, uuid)
from public;
grant execute on function public.owner_clock_records(uuid, uuid)
to authenticated;

drop function if exists
public.owner_update_clock_in(uuid, timestamptz, text);
create or replace function public.owner_update_clock_in(
p_record uuid, p_clock_in timestamptz, p_photo_path text,
p_lat double precision default null,
p_lng double precision default null)
returns public.records
language plpgsql security definer set search_path = public as $$
declare r public.records; row_out public.records;
begin
if not public.is_owner() then
raise exception 'not_allowed';
end if;
select * into r from public.records
where id = p_record and type = 'shift' for update;
if not found then raise exception 'not_found'; end if;
if p_photo_path is not null and p_photo_path not like
r.org_id::text || '/' || r.user_id::text || '/%' then
raise exception 'bad_photo_path';
end if;
perform set_config('app.manual_clock', '1', true);
update public.records set
clock_in = p_clock_in,
record_date = (p_clock_in at time zone coalesce(
(select nullif(o.timezone, '') from public.organizations o
where o.id = r.org_id), 'America/Toronto'))::date,
hours = case when clock_out is not null and clock_out > p_clock_in
then round((extract(epoch from (clock_out - p_clock_in))
/ 3600)::numeric, 4) else hours end,
clock_in_lat = coalesce(p_lat, clock_in_lat),
clock_in_lng = coalesce(p_lng, clock_in_lng),
lat = coalesce(p_lat, lat), lng = coalesce(p_lng, lng),
clock_in_photo_path = coalesce(p_photo_path, clock_in_photo_path),
photo_path = coalesce(photo_path, p_photo_path),
manual = true
where id = r.id returning * into row_out;
return row_out;
end;
$$;
revoke all on function
public.owner_update_clock_in(uuid, timestamptz, text, double precision, double precision) from public;
grant execute on function
public.owner_update_clock_in(uuid, timestamptz, text, double precision, double precision)
to authenticated;

drop policy if exists clock_photos_owner_write on storage.objects;
create policy clock_photos_owner_write on storage.objects
for insert to authenticated
with check (bucket_id = 'clock-photos'
and public.is_owner());
drop policy if exists clock_photos_owner_update on storage.objects;
create policy clock_photos_owner_update on storage.objects
for update to authenticated
using (bucket_id = 'clock-photos'
and public.is_owner())
with check (bucket_id = 'clock-photos'
and public.is_owner());
notify pgrst, 'reload schema';
commit;
