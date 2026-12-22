begin;
alter table public.records
add column if not exists
recurring boolean not null
default false;
drop function if exists
public.list_report_pay_items(
uuid, uuid);
create function
public.list_report_pay_items(
p_org uuid,
p_membership uuid
)
returns table (
id uuid,
membership_id uuid,
user_id uuid,
type text,
title text,
amount numeric,
record_date date,
recurring boolean
)
language sql
stable
security definer
set search_path = public
as $$
select
r.id, m.id, r.user_id,
r.type, r.title, r.amount,
r.record_date, r.recurring
from public.records r
join public.memberships m
on m.id = p_membership
and m.org_id = r.org_id
and m.user_id = r.user_id
and m.active
where r.org_id = p_org
and r.type in
('deduction', 'addition')
and public.
can_manage_pay_items(m.id)
order by
r.record_date desc, r.title;
$$;
revoke all on function
public.list_report_pay_items(
uuid, uuid)
from public;
grant execute on function
public.list_report_pay_items(
uuid, uuid)
to authenticated;
notify pgrst, 'reload schema';
commit;
