begin;
create or replace function
public.save_report_manual_clock(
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
row_out public.records;
begin
select * into target
from public.memberships
where id = p_membership
and active;
if not found
or not public.can_report_manage_member(
p_membership)
or not public.can_manual_clock(
p_membership) then
raise exception 'not_allowed';
end if;
row_out := public.save_manual_clock(
p_membership,p_branch,p_date,p_in,p_out);
if row_out.org_id <> target.org_id
or row_out.user_id <> target.user_id then
raise exception 'selected_person_mismatch';
end if;
return row_out;
end;
$$;
revoke all on function
public.save_report_manual_clock(
uuid,uuid,date,text,text)
from public;
grant execute on function
public.save_report_manual_clock(
uuid,uuid,date,text,text)
to authenticated;
create or replace function
public.update_report_manual_clock(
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
target public.memberships;
old_row public.records;
row_out public.records;
begin
select * into target
from public.memberships
where id = p_membership
and active;
select * into old_row
from public.records
where id = p_id
and type = 'shift';
if target.id is null
or old_row.id is null
or old_row.org_id <> target.org_id
or old_row.user_id <> target.user_id
or not public.can_report_manage_member(
p_membership)
or not public.can_manual_clock(
p_membership) then
raise exception 'not_allowed';
end if;
row_out := public.update_manual_clock(
p_id,p_membership,p_branch,
p_date,p_in,p_out);
if row_out.org_id <> target.org_id
or row_out.user_id <> target.user_id then
raise exception 'selected_person_mismatch';
end if;
return row_out;
end;
$$;
revoke all on function
public.update_report_manual_clock(
uuid,uuid,uuid,date,text,text)
from public;
grant execute on function
public.update_report_manual_clock(
uuid,uuid,uuid,date,text,text)
to authenticated;
notify pgrst, 'reload schema';
commit;
