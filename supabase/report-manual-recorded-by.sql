begin;
alter table public.records
add column if not exists
recorded_by uuid
references public.profiles(id)
on delete set null;
alter table public.records
add column if not exists
updated_by uuid
references public.profiles(id)
on delete set null;
update public.records
set recorded_by = user_id
where recorded_by is null
and not coalesce(manual,false);
create or replace function
public.set_record_actor()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
if tg_op = 'INSERT' then
new.recorded_by := coalesce(
new.recorded_by,auth.uid(),new.user_id);
new.updated_by := coalesce(
auth.uid(),new.recorded_by);
else
new.recorded_by := coalesce(
old.recorded_by,new.recorded_by);
if auth.uid() is not null then
new.updated_by := auth.uid();
end if;
end if;
return new;
end;
$$;
drop trigger if exists
records_set_actor
on public.records;
create trigger records_set_actor
before insert or update
on public.records
for each row execute function
public.set_record_actor();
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
manual boolean,
recorded_by uuid,
recorded_by_name text,
recorded_by_email text,
updated_by uuid,
updated_by_name text,
updated_by_email text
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
coalesce(r.manual,false),
r.recorded_by,
coalesce(nullif(trim(concat_ws(
' ',rp.first_name,rp.last_name)),''),
rp.display_name,re.email,''),
coalesce(re.email,''),
r.updated_by,
coalesce(nullif(trim(concat_ws(
' ',up.first_name,up.last_name)),''),
up.display_name,ue.email,''),
coalesce(ue.email,'')
from public.records r
join public.memberships m
on m.org_id = r.org_id
and m.user_id = r.user_id
and m.active
left join public.profiles p
on p.id = r.user_id
left join lateral (
select ue2.email
from public.user_emails ue2
where ue2.user_id = r.user_id
order by ue2.is_primary desc
limit 1
) e on true
left join public.profiles rp
on rp.id = r.recorded_by
left join lateral (
select ue3.email
from public.user_emails ue3
where ue3.user_id = r.recorded_by
order by ue3.is_primary desc
limit 1
) re on true
left join public.profiles up
on up.id = r.updated_by
left join lateral (
select ue4.email
from public.user_emails ue4
where ue4.user_id = r.updated_by
order by ue4.is_primary desc
limit 1
) ue on true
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
notify pgrst, 'reload schema';
commit;
