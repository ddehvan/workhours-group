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
begin;
alter table public.records
add column if not exists
total_amount numeric;
alter table public.records
add column if not exists
installment_count integer;
alter table public.records
drop constraint if exists
records_total_amount_check;
alter table public.records
add constraint
records_total_amount_check
check (
total_amount is null
or (
total_amount > 0
and recurring
)
);
alter table public.records
drop constraint if exists
records_installments_check;
alter table public.records
add constraint
records_installments_check
check (
installment_count is null
or (
installment_count > 0
and recurring
and total_amount is not null
)
);
drop function if exists
public.list_pay_items(uuid);
create function
public.list_pay_items(
p_org uuid
)
returns table (
id uuid,
membership_id uuid,
user_id uuid,
type text,
title text,
amount numeric,
record_date date,
recurring boolean,
total_amount numeric,
installment_count integer
)
language sql
stable
security definer
set search_path = public
as $$
select
r.id, m.id, r.user_id,
r.type, r.title, r.amount,
r.record_date, r.recurring,
r.total_amount,
r.installment_count
from public.records r
join public.memberships m
on m.org_id = r.org_id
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
public.list_pay_items(uuid)
from public;
grant execute on function
public.list_pay_items(uuid)
to authenticated;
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
recurring boolean,
total_amount numeric,
installment_count integer
)
language sql
stable
security definer
set search_path = public
as $$
select
r.id, m.id, r.user_id,
r.type, r.title, r.amount,
r.record_date, r.recurring,
r.total_amount,
r.installment_count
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
drop function if exists
public.save_pay_item(
uuid, uuid, text, text,
numeric, date, boolean);
drop function if exists
public.save_pay_item(
uuid, uuid, text, text,
numeric, date, boolean,
numeric, integer);
create or replace function
public.save_pay_item(
p_id uuid,
p_membership uuid,
p_type text,
p_title text,
p_amount numeric,
p_date date,
p_recurring boolean,
p_total_amount numeric,
p_installment_count integer
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
target public.memberships;
saved uuid;
old_row public.records;
begin
if p_type not in
('deduction', 'addition')
or coalesce(
btrim(p_title), '') = ''
or length(btrim(p_title)) > 120
or p_amount is null
or p_amount <= 0
or p_date is null
or (
p_total_amount is not null
and (
p_total_amount <= 0
or not coalesce(
p_recurring, false)
)
)
or (
p_installment_count is not null
and (
p_installment_count <= 0
or p_total_amount is null
or not coalesce(
p_recurring, false)
)
)
then
raise exception 'bad_pay_item'
using errcode = '22023';
end if;
if not public.
can_manage_pay_items(
p_membership)
then
raise exception 'not_allowed'
using errcode = '42501';
end if;
select * into target
from public.memberships
where id = p_membership
and active;
if public.pay_item_closed(
target.org_id, p_date)
then
raise exception 'month_closed'
using errcode = '42501';
end if;
if p_id is null then
insert into public.records (
client_id, org_id, user_id,
type, record_date, amount,
title, recurring,
total_amount,
installment_count)
values (
'pay:' ||
gen_random_uuid()::text,
target.org_id,
target.user_id, p_type,
p_date, p_amount,
btrim(p_title),
coalesce(p_recurring, false),
case
when coalesce(
p_recurring, false)
then p_total_amount
else null
end,
case
when coalesce(
p_recurring, false)
then p_installment_count
else null
end)
returning id into saved;
else
select * into old_row
from public.records
where id = p_id
and org_id = target.org_id
and user_id = target.user_id
and type in
('deduction', 'addition');
if not found
or public.pay_item_closed(
old_row.org_id,
old_row.record_date)
then
raise exception 'not_found'
using errcode = '42501';
end if;
update public.records
set type = p_type,
title = btrim(p_title),
amount = p_amount,
record_date = p_date,
recurring =
coalesce(p_recurring, false),
total_amount = case
when coalesce(
p_recurring, false)
then p_total_amount
else null
end,
installment_count = case
when coalesce(
p_recurring, false)
then p_installment_count
else null
end
where id = p_id
returning id into saved;
end if;
return saved;
end;
$$;
revoke all on function
public.save_pay_item(
uuid, uuid, text, text,
numeric, date, boolean,
numeric, integer)
from public;
grant execute on function
public.save_pay_item(
uuid, uuid, text, text,
numeric, date, boolean,
numeric, integer)
to authenticated;
notify pgrst, 'reload schema';
commit;
