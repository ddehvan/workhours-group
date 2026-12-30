begin;
alter table public.records
add column if not exists delivery
numeric not null default 0;
do $$
begin
if not exists (
select 1 from pg_constraint
where conname = 'records_delivery_check'
and conrelid = 'public.records'::regclass
) then
alter table public.records
add constraint records_delivery_check
check (
delivery >= 0
and (
type <> 'sale'
or amount is null
or delivery <= amount
)
);
end if;
end;
$$;
create or replace function
public.save_report_sale(
p_id uuid,
p_membership uuid,
p_branch uuid,
p_date date,
p_invoice text,
p_amount numeric,
p_cash boolean,
p_commission_pct numeric,
p_delivery numeric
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
v_cap numeric;
v_delivery numeric;
v_tax numeric;
v_pretax numeric;
begin
if not public.can_report_manage_member(
p_membership
) then
raise exception 'not_allowed';
end if;
select * into target
from public.memberships
where id = p_membership;
v_cap := public.effective_sale_commission_cap(
target.org_id,
target.user_id,
p_branch,
p_date
);
v_delivery := coalesce(p_delivery, 0);
v_tax := case
when target.pay_settings->>'taxRate'
~ '^[0-9]+(\.[0-9]+)?$'
then (target.pay_settings->>'taxRate')::numeric
else 13
end;
v_pretax := case
when p_cash then p_amount
else p_amount / (1 + v_tax / 100)
end;
if p_date is null
or p_amount is null
or p_amount <= 0
or p_cash is null
or p_commission_pct is null
or p_commission_pct < 0
or p_commission_pct > v_cap
or v_delivery < 0
or v_delivery > v_pretax + 0.005
or length(coalesce(p_invoice, '')) > 100
or not public.report_sale_branch_ok(
p_membership,
p_branch
) then
raise exception 'invalid_sale';
end if;
if exists (
select 1
from public.closed_months c
where c.org_id = target.org_id
and c.month = to_char(p_date, 'YYYY-MM')
)
and public.my_role(target.org_id)
not in ('manager', 'sales_manager')
then
raise exception 'month_closed';
end if;
perform set_config('app.own_sale', '1', true);
if p_id is null then
insert into public.records (
client_id,
org_id,
user_id,
branch_id,
type,
record_date,
invoice,
amount,
cash,
commission_pct,
delivery
)
values (
'sale:' || gen_random_uuid()::text,
target.org_id,
target.user_id,
p_branch,
'sale',
p_date,
nullif(trim(coalesce(p_invoice, '')), ''),
p_amount,
p_cash,
p_commission_pct,
v_delivery
)
returning * into row_out;
return row_out;
end if;
select * into old_row
from public.records
where id = p_id
and type = 'sale';
if not found
or old_row.org_id <> target.org_id
or old_row.user_id <> target.user_id
then
raise exception 'not_found';
end if;
if exists (
select 1
from public.closed_months c
where c.org_id = target.org_id
and c.month = to_char(
old_row.record_date,
'YYYY-MM'
)
)
and public.my_role(target.org_id)
not in ('manager', 'sales_manager')
then
raise exception 'month_closed';
end if;
update public.records
set branch_id = p_branch,
record_date = p_date,
invoice = nullif(
trim(coalesce(p_invoice, '')),
''
),
amount = p_amount,
cash = p_cash,
commission_pct = p_commission_pct,
delivery = v_delivery
where id = p_id
and type = 'sale'
returning * into row_out;
return row_out;
end;
$$;
revoke all on function
public.save_report_sale(
uuid, uuid, uuid, date, text,
numeric, boolean, numeric, numeric
)
from public;
grant execute on function
public.save_report_sale(
uuid, uuid, uuid, date, text,
numeric, boolean, numeric, numeric
)
to authenticated;
create or replace function
public.save_report_sale(
p_id uuid,
p_membership uuid,
p_branch uuid,
p_date date,
p_invoice text,
p_amount numeric,
p_cash boolean,
p_commission_pct numeric
)
returns public.records
language sql
security definer
set search_path = public
as $$
select public.save_report_sale(
p_id,
p_membership,
p_branch,
p_date,
p_invoice,
p_amount,
p_cash,
p_commission_pct,
0
);
$$;
revoke all on function
public.save_report_sale(
uuid, uuid, uuid, date, text,
numeric, boolean, numeric
)
from public;
grant execute on function
public.save_report_sale(
uuid, uuid, uuid, date, text,
numeric, boolean, numeric
)
to authenticated;
notify pgrst, 'reload schema';
commit;
