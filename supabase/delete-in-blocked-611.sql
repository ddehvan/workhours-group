-- 6.11 (Davoud Dec 31): deleting clock-in while a
-- clock-out exists is not possible, like saving a
-- clock-out alone. Run once in Supabase SQL Editor.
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
if p_kind = 'in' and old_row.clock_out is not null then
raise exception 'delete_in_blocked'; end if;
perform set_config('app.manual_clock','1',true);
if (p_kind = 'in' and old_row.clock_out is null)
or (p_kind = 'out' and old_row.clock_in is null) then
delete from public.records where id = p_id;
return p_id;
end if;
update public.records set clock_out = null, hours = null,
clock_out_photo_path = null, clock_out_lat = null,
clock_out_lng = null, punched_at = clock_in
where id = p_id;
return p_id;
end;
$$;
revoke all on function public.delete_clock_punch(uuid,text)
from public;
grant execute on function public.delete_clock_punch(uuid,text)
to authenticated;
