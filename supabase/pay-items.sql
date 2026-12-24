begin;
alter table public.records
add column if not exists
recurring boolean not null
default false;
create or replace function
public.can_manage_pay_items(
p_membership uuid
)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
target public.memberships;
caller public.memberships;
perms jsonb;
begin
select * into target
from public.memberships
where id = p_membership
and active;
if not found then
return false;
end if;
if exists (
select 1
from public.profiles p
where p.id = target.user_id
and coalesce(
p.platform_owner, false)
) then
return false;
end if;
select * into caller
from public.memberships
where org_id = target.org_id
and user_id = auth.uid()
and active;
if not found then
return false;
end if;
if caller.role = 'manager' then
return true;
end if;
if caller.user_id =
target.user_id then
return false;
end if;
if caller.role = 'accountant'
and target.role <> 'manager'
then
return true;
end if;
perms :=
public.member_perms_org(
caller.id);
return (
coalesce(
(perms ->>
'edit_financial_settings')
::boolean, false)
or coalesce(
(perms ->> 'edit_records')
::boolean, false)
or coalesce(
(perms ->> 'manage_members')
::boolean, false)
) and (
public.role_rank_org(
target.org_id, caller.role) <
public.role_rank_org(
target.org_id, target.role)
or public.
can_manage_descendant(
target.id)
);
end;
$$;
revoke all on function
public.can_manage_pay_items(uuid)
from public;
grant execute on function
public.can_manage_pay_items(uuid)
to authenticated;
drop function if exists
public.pay_item_targets(uuid);
create function
public.pay_item_targets(
p_org uuid
)
returns table (
membership_id uuid,
user_id uuid,
name text,
email text,
role text
)
language sql
stable
security definer
set search_path = public
as $$
select
m.id,
m.user_id,
coalesce(nullif(trim(
concat_ws(' ',
pr.first_name,
pr.last_name)), ''),
pr.display_name, ''),
coalesce(
(select e.email
from public.user_emails e
where e.user_id = m.user_id
order by e.is_primary desc
limit 1),
(select u.email
from auth.users u
where u.id = m.user_id), ''),
m.role
from public.memberships m
left join public.profiles pr
on pr.id = m.user_id
where m.org_id = p_org
and m.active
and public.
can_manage_pay_items(m.id)
order by
public.role_rank_org(
p_org, m.role), 3, 4;
$$;
revoke all on function
public.pay_item_targets(uuid)
from public;
grant execute on function
public.pay_item_targets(uuid)
to authenticated;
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
create or replace function
public.pay_item_closed(
p_org uuid,
p_date date
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
select exists (
select 1
from public.closed_months c
where c.org_id = p_org
and c.month = to_char(
p_date, 'YYYY-MM')
) and public.my_role(p_org)
not in (
'manager', 'sales_manager');
$$;
revoke all on function
public.pay_item_closed(
uuid, date)
from public;
grant execute on function
public.pay_item_closed(
uuid, date)
to authenticated;
create or replace function
public.save_pay_item(
p_id uuid,
p_membership uuid,
p_type text,
p_title text,
p_amount numeric,
p_date date,
p_recurring boolean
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
title, recurring)
values (
'pay:' ||
gen_random_uuid()::text,
target.org_id,
target.user_id, p_type,
p_date, p_amount,
btrim(p_title),
coalesce(p_recurring, false))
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
coalesce(p_recurring, false)
where id = p_id
returning id into saved;
end if;
return saved;
end;
$$;
revoke all on function
public.save_pay_item(
uuid, uuid, text, text,
numeric, date, boolean)
from public;
grant execute on function
public.save_pay_item(
uuid, uuid, text, text,
numeric, date, boolean)
to authenticated;
create or replace function
public.delete_pay_item(
p_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
target_id uuid;
row_org uuid;
row_date date;
begin
select m.id, r.org_id,
r.record_date
into target_id, row_org,
row_date
from public.records r
join public.memberships m
on m.org_id = r.org_id
and m.user_id = r.user_id
and m.active
where r.id = p_id
and r.type in
('deduction', 'addition');
if target_id is null
or not public.
can_manage_pay_items(
target_id)
or public.pay_item_closed(
row_org, row_date)
then
raise exception 'not_allowed'
using errcode = '42501';
end if;
delete from public.records
where id = p_id;
end;
$$;
revoke all on function
public.delete_pay_item(uuid)
from public;
grant execute on function
public.delete_pay_item(uuid)
to authenticated;
create or replace function
public.guard_pay_items()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
target_id uuid;
row_org uuid;
row_user uuid;
row_date date;
old_date date;
begin
if auth.uid() is null
or coalesce(current_setting(
'app.delete_user',true),'') = '1' then
return coalesce(new, old);
end if;
if tg_op = 'DELETE' then
row_org := old.org_id;
row_user := old.user_id;
row_date := old.record_date;
old_date := old.record_date;
if old.type not in
('deduction', 'addition')
then
return old;
end if;
else
row_org := new.org_id;
row_user := new.user_id;
row_date := new.record_date;
if tg_op = 'UPDATE' then
old_date := old.record_date;
end if;
if new.type not in
('deduction', 'addition')
and not (
tg_op = 'UPDATE'
and old.type in
('deduction', 'addition'))
then
return new;
end if;
end if;
if row_org is null then
return coalesce(new, old);
end if;
select id into target_id
from public.memberships
where org_id = row_org
and user_id = row_user
and active;
if target_id is null
or not public.
can_manage_pay_items(
target_id)
or public.pay_item_closed(
row_org, row_date)
or (
old_date is not null
and public.pay_item_closed(
row_org, old_date))
then
raise exception 'not_allowed'
using errcode = '42501';
end if;
return coalesce(new, old);
end;
$$;
drop trigger if exists
records_guard_pay_items
on public.records;
create trigger
records_guard_pay_items
before insert or update
or delete
on public.records
for each row
execute function
public.guard_pay_items();
notify pgrst, 'reload schema';
commit;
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
