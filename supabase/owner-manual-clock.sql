begin;
create or replace function public.owner_clock_branches(p_org uuid)
returns table (id uuid, name text, address text,
lat double precision, lng double precision,
default_language text, timezone text)
language sql stable security definer set search_path = public as $$
select b.id, b.name, b.address, b.lat, b.lng,
b.default_language, b.timezone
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
email text, role text, branch_ids uuid[])
language sql stable security definer set search_path = public as $$
select m.id, m.user_id,
coalesce(nullif(trim(concat_ws(' ', p.first_name, p.last_name)), ''),
p.display_name, e.email, ''),
coalesce(e.email, ''), m.role,
coalesce((select array_agg(mb.branch_id)
from public.membership_branches mb
where mb.membership_id = m.id), '{}'::uuid[])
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

drop function if exists public.owner_clock_records(uuid, uuid);
create function public.owner_clock_records(p_org uuid, p_user uuid)
returns table (id uuid, org_id uuid, user_id uuid, branch_id uuid,
record_date date, clock_in timestamptz, clock_out timestamptz,
clock_in_photo_path text, clock_out_photo_path text,
clock_in_lat double precision, clock_in_lng double precision,
clock_out_lat double precision, clock_out_lng double precision,
lat double precision, lng double precision, branch_name text,
branch_address text, branch_language text, branch_timezone text,
org_name text, org_language text, org_timezone text)
language sql stable security definer set search_path = public as $$
select r.id, r.org_id, r.user_id, r.branch_id, r.record_date,
r.clock_in, r.clock_out, r.clock_in_photo_path,
r.clock_out_photo_path, r.clock_in_lat, r.clock_in_lng,
r.clock_out_lat, r.clock_out_lng, r.lat, r.lng,
b.name, b.address, b.default_language, b.timezone, o.name,
coalesce(o.payroll_rules->>'sharedLanguage',
o.payroll_rules->>'organizationLanguage'), o.timezone
from public.records r
join public.organizations o on o.id = r.org_id
left join public.branches b on b.id = r.branch_id
where r.org_id = p_org and r.user_id = p_user
and r.type = 'shift' and public.is_owner()
order by r.record_date desc, r.clock_in desc
limit 200;
$$;
revoke all on function public.owner_clock_records(uuid, uuid)
from public;
grant execute on function public.owner_clock_records(uuid, uuid)
to authenticated;

create or replace function public.owner_save_clock(
p_record uuid, p_org uuid, p_user uuid, p_branch uuid,
p_in timestamptz, p_out timestamptz,
p_in_lat double precision, p_in_lng double precision,
p_out_lat double precision, p_out_lng double precision,
p_in_photo text, p_out_photo text)
returns public.records
language plpgsql security definer set search_path = public as $$
declare r public.records; row_out public.records; tz text;
begin
if not public.is_owner() then raise exception 'not_allowed'; end if;
if p_in is null then raise exception 'bad_punch_time'; end if;
if p_in_photo is not null and p_in_photo not like
p_org::text || '/' || p_user::text || '/%' then
raise exception 'bad_photo_path'; end if;
if p_out_photo is not null and p_out_photo not like
p_org::text || '/' || p_user::text || '/%' then
raise exception 'bad_photo_path'; end if;
select coalesce(nullif(o.timezone, ''), 'America/Toronto') into tz
from public.organizations o where o.id = p_org;
perform set_config('app.manual_clock', '1', true);
if p_record is null then
insert into public.records (org_id, user_id, branch_id, type,
record_date, hours, clock_in, clock_out, punched_at, manual,
clock_in_lat, clock_in_lng, clock_out_lat, clock_out_lng,
lat, lng, clock_in_photo_path, clock_out_photo_path, photo_path)
values (p_org, p_user, p_branch, 'shift',
(p_in at time zone tz)::date,
case when p_out is not null and p_out > p_in
then round((extract(epoch from (p_out - p_in)) / 3600)::numeric, 4)
else null end,
p_in, p_out, p_in, true,
p_in_lat, p_in_lng, p_out_lat, p_out_lng,
p_in_lat, p_in_lng, p_in_photo, p_out_photo, p_in_photo)
returning * into row_out;
else
select * into r from public.records
where id = p_record and type = 'shift' for update;
if not found then raise exception 'not_found'; end if;
update public.records set
org_id = p_org, user_id = p_user, branch_id = p_branch,
record_date = (p_in at time zone tz)::date,
hours = case when p_out is not null and p_out > p_in
then round((extract(epoch from (p_out - p_in)) / 3600)::numeric, 4)
else null end,
clock_in = p_in, clock_out = p_out, punched_at = p_in,
manual = true,
clock_in_lat = p_in_lat, clock_in_lng = p_in_lng,
clock_out_lat = p_out_lat, clock_out_lng = p_out_lng,
lat = p_in_lat, lng = p_in_lng,
clock_in_photo_path = p_in_photo,
clock_out_photo_path = p_out_photo,
photo_path = coalesce(p_in_photo, photo_path)
where id = r.id returning * into row_out;
end if;
return row_out;
end;
$$;
revoke all on function public.owner_save_clock(uuid, uuid, uuid,
uuid, timestamptz, timestamptz, double precision, double precision,
double precision, double precision, text, text) from public;
grant execute on function public.owner_save_clock(uuid, uuid, uuid,
uuid, timestamptz, timestamptz, double precision, double precision,
double precision, double precision, text, text) to authenticated;

drop policy if exists clock_photos_owner_write on storage.objects;
create policy clock_photos_owner_write on storage.objects
for insert to authenticated
with check (bucket_id = 'clock-photos' and public.is_owner());
drop policy if exists clock_photos_owner_update on storage.objects;
create policy clock_photos_owner_update on storage.objects
for update to authenticated
using (bucket_id = 'clock-photos' and public.is_owner())
with check (bucket_id = 'clock-photos' and public.is_owner());
notify pgrst, 'reload schema';
commit;
