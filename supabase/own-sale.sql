begin;
create or replace function
public.can_use_sale_branch(
p_org uuid,
p_branch uuid
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
select case
when p_branch is null then
not exists (
select 1
from public.branches b
where b.org_id = p_org
)
else exists (
select 1
from public.branches b
join public.memberships m
on m.org_id = p_org
and m.user_id = auth.uid()
and m.active
where b.id = p_branch
and b.org_id = p_org
and (
m.scope <> 'branch'
or exists (
select 1
from public.membership_branches mb
where mb.membership_id = m.id
and mb.branch_id = b.id
)
)
)
end;
$$;
revoke all on function
public.can_use_sale_branch(uuid, uuid)
from public;
grant execute on function
public.can_use_sale_branch(uuid, uuid)
to authenticated;
create or replace function
public.guard_own_sale()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
v_row public.records;
v_closed boolean;
begin
v_row := coalesce(new, old);
if auth.uid() is null
or coalesce(current_setting(
'app.delete_user',true),'') = '1'
or v_row.type <> 'sale'
or v_row.org_id is null
or v_row.user_id
is distinct from auth.uid() then
return v_row;
end if;
if tg_op = 'UPDATE' and (
new.id <> old.id
or new.user_id <> old.user_id
or new.org_id <> old.org_id
or new.type <> old.type
) then
raise exception 'sale is fixed'
using errcode = '42501';
end if;
select exists (
select 1
from public.closed_months c
where c.org_id = v_row.org_id
and c.month =
to_char(v_row.record_date, 'YYYY-MM')
) into v_closed;
if v_closed and public.my_role(
v_row.org_id
) not in ('manager', 'sales_manager')
then
raise exception 'sale month is closed'
using errcode = '42501';
end if;
if tg_op = 'DELETE' then
return old;
end if;
if new.amount is null
or new.amount <= 0
or new.cash is null
or length(coalesce(
new.invoice, '')) > 100
or not public.is_member(new.org_id)
or not public.can_use_sale_branch(
new.org_id, new.branch_id
) then
raise exception 'invalid own sale'
using errcode = '42501';
end if;
return new;
end;
$$;
drop trigger if exists
guard_own_sale on public.records;
create trigger guard_own_sale
before insert or update or delete
on public.records
for each row
execute function
public.guard_own_sale();
drop policy if exists
records_update_own_sale
on public.records;
create policy records_update_own_sale
on public.records
for update
using (
type = 'sale'
and org_id is not null
and user_id = auth.uid()
and public.is_member(org_id)
and not exists (
select 1
from public.closed_months c
where c.org_id = records.org_id
and c.month =
to_char(
records.record_date, 'YYYY-MM')
)
)
with check (
type = 'sale'
and org_id is not null
and user_id = auth.uid()
and public.is_member(org_id)
and amount > 0
and cash is not null
and public.can_use_sale_branch(
org_id, branch_id
)
and not exists (
select 1
from public.closed_months c
where c.org_id = records.org_id
and c.month =
to_char(
records.record_date, 'YYYY-MM')
)
);
drop policy if exists
records_delete_own_sale
on public.records;
create policy records_delete_own_sale
on public.records
for delete
using (
type = 'sale'
and org_id is not null
and user_id = auth.uid()
and public.is_member(org_id)
and not exists (
select 1
from public.closed_months c
where c.org_id = records.org_id
and c.month =
to_char(
records.record_date, 'YYYY-MM')
)
);
notify pgrst, 'reload schema';
commit;

begin;
alter table public.records
add column if not exists
commission_pct numeric;
create or replace function
public.sale_commission_cap(
p_org uuid,
p_user uuid
)
returns numeric
language sql
stable
security definer
set search_path = public
as $$
select greatest(0,coalesce((
select (m.pay_settings ->>
'percent')::numeric
from public.memberships m
where m.org_id = p_org
and m.user_id = p_user
and m.active
limit 1),0));
$$;
revoke all on function
public.sale_commission_cap(uuid,uuid)
from public;
grant execute on function
public.sale_commission_cap(uuid,uuid)
to authenticated;
create or replace function
public.guard_own_sale()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
v_row public.records;
v_closed boolean;
begin
v_row := coalesce(new, old);
if auth.uid() is null
or coalesce(current_setting(
'app.delete_user',true),'') = '1'
or v_row.type <> 'sale'
or v_row.org_id is null
or v_row.user_id
is distinct from auth.uid() then
return v_row;
end if;
if tg_op = 'UPDATE' and (
new.id <> old.id
or new.user_id <> old.user_id
or new.org_id <> old.org_id
or new.type <> old.type
) then
raise exception 'sale is fixed'
using errcode = '42501';
end if;
select exists (
select 1
from public.closed_months c
where c.org_id = v_row.org_id
and c.month =
to_char(v_row.record_date, 'YYYY-MM')
) into v_closed;
if v_closed and public.my_role(
v_row.org_id
) not in ('manager', 'sales_manager')
then
raise exception 'sale month is closed'
using errcode = '42501';
end if;
if tg_op = 'DELETE' then
return old;
end if;
if new.amount is null
or new.amount <= 0
or new.cash is null
or length(coalesce(
new.invoice, '')) > 100
or not public.is_member(new.org_id)
or not public.can_use_sale_branch(
new.org_id, new.branch_id
) then
raise exception 'invalid own sale'
using errcode = '42501';
end if;
return new;
end;
$$;
drop trigger if exists
guard_own_sale on public.records;
create trigger guard_own_sale
before insert or update or delete
on public.records
for each row
execute function
public.guard_own_sale();
do $$
begin
perform set_config(
'app.own_sale','1',true);
end
$$;
update public.records r
set commission_pct =
public.sale_commission_cap(
r.org_id,r.user_id)
where r.type = 'sale'
and r.org_id is not null
and r.commission_pct is null;
create or replace function
public.guard_sale_commission_cap()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
v_cap numeric;
begin
if new.type <> 'sale'
or new.org_id is null then
return new;
end if;
v_cap := public.
sale_commission_cap(
new.org_id,new.user_id);
if new.commission_pct is null then
new.commission_pct := v_cap;
return new;
end if;
if tg_op = 'UPDATE'
and new.commission_pct
is not distinct from
old.commission_pct then
return new;
end if;
if new.commission_pct < 0
or new.commission_pct > v_cap then
raise exception
'commission_above_cap'
using errcode = '42501';
end if;
return new;
end;
$$;
drop trigger if exists
guard_sale_commission_cap
on public.records;
create trigger
guard_sale_commission_cap
before insert or update
on public.records
for each row
execute function
public.guard_sale_commission_cap();
drop function if exists
public.report_people(uuid);
create function
public.report_people(p_org uuid)
returns table (
membership_id uuid,
user_id uuid,
name text,
email text,
role text,
scope text,
branch_ids uuid[],
is_self boolean,
can_manage boolean,
can_delete boolean,
pay_settings jsonb,
commission_cap numeric
)
language sql
stable
security definer
set search_path = public
as $$
select m.id,m.user_id,
coalesce(nullif(trim(concat_ws(
' ',p.first_name,p.last_name)),''),
p.display_name,e.email,''),
coalesce(e.email,''),m.role,
coalesce(m.scope,'all'),
coalesce((
select array_agg(mb.branch_id)
from public.membership_branches mb
where mb.membership_id = m.id
),'{}'::uuid[]),
m.user_id = auth.uid(),
public.
can_report_manage_member(m.id),
public.
can_report_delete_member(m.id),
case when m.user_id = auth.uid()
or public.my_role(p_org) = 'manager'
or coalesce((
public.member_perms_org((
select cm.id
from public.memberships cm
where cm.org_id = p_org
and cm.user_id = auth.uid()
and cm.active
limit 1)) ->>
'view_reports')::boolean,false)
or coalesce((
public.member_perms_org((
select cm.id
from public.memberships cm
where cm.org_id = p_org
and cm.user_id = auth.uid()
and cm.active
limit 1)) ->>
'export_payroll')::boolean,false)
or public.
can_edit_financial_member(m.id)
then m.pay_settings end,
public.sale_commission_cap(
p_org,m.user_id)
from public.memberships m
left join public.profiles p
on p.id = m.user_id
left join lateral (
select ue.email
from public.user_emails ue
where ue.user_id = m.user_id
order by ue.is_primary desc
limit 1
) e on true
where m.org_id = p_org
and m.active
and public.
can_report_view_member(m.id)
order by
(m.user_id = auth.uid()) desc,
public.role_rank_org(p_org,m.role),
3,4;
$$;
revoke all on function
public.report_people(uuid)
from public;
grant execute on function
public.report_people(uuid)
to authenticated;
drop function if exists
public.save_report_sale(
uuid,uuid,uuid,date,text,
numeric,boolean,numeric);
create function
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
language plpgsql
security definer
set search_path = public
as $$
declare
target public.memberships;
old_row public.records;
row_out public.records;
v_cap numeric;
begin
if not public.
can_report_manage_member(p_membership)
then raise exception 'not_allowed';
end if;
select * into target
from public.memberships
where id = p_membership;
v_cap := public.
sale_commission_cap(
target.org_id,target.user_id);
if p_date is null
or p_amount is null
or p_amount <= 0
or p_cash is null
or p_commission_pct is null
or p_commission_pct < 0
or p_commission_pct > v_cap
or length(coalesce(
p_invoice,'')) > 100
or not public.
report_sale_branch_ok(
p_membership,p_branch)
then raise exception 'invalid_sale';
end if;
if exists (
select 1
from public.closed_months c
where c.org_id = target.org_id
and c.month =
to_char(p_date,'YYYY-MM'))
and public.my_role(target.org_id)
not in ('manager','sales_manager')
then raise exception 'month_closed';
end if;
perform set_config(
'app.own_sale','1',true);
if p_id is null then
insert into public.records (
client_id,org_id,user_id,branch_id,
type,record_date,invoice,amount,cash,
commission_pct)
values (
'sale:' || gen_random_uuid()::text,
target.org_id,target.user_id,p_branch,
'sale',p_date,
nullif(trim(coalesce(
p_invoice,'')),''),
p_amount,p_cash,p_commission_pct)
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
then raise exception 'not_found';
end if;
if exists (
select 1
from public.closed_months c
where c.org_id = target.org_id
and c.month = to_char(
old_row.record_date,'YYYY-MM'))
and public.my_role(target.org_id)
not in ('manager','sales_manager')
then raise exception 'month_closed';
end if;
update public.records
set branch_id = p_branch,
record_date = p_date,
invoice =
nullif(trim(coalesce(
p_invoice,'')),''),
amount = p_amount,
cash = p_cash,
commission_pct = p_commission_pct
where id = p_id
and type = 'sale'
returning * into row_out;
return row_out;
end;
$$;
revoke all on function
public.save_report_sale(
uuid,uuid,uuid,date,text,
numeric,boolean,numeric)
from public;
grant execute on function
public.save_report_sale(
uuid,uuid,uuid,date,text,
numeric,boolean,numeric)
to authenticated;
create or replace function
public.save_report_sale(
p_id uuid,
p_membership uuid,
p_branch uuid,
p_date date,
p_invoice text,
p_amount numeric,
p_cash boolean
)
returns public.records
language sql
security definer
set search_path = public
as $$
select public.save_report_sale(
p_id,p_membership,p_branch,p_date,
p_invoice,p_amount,p_cash,
public.sale_commission_cap(
(select org_id
from public.memberships
where id = p_membership),
(select user_id
from public.memberships
where id = p_membership)));
$$;
revoke all on function
public.save_report_sale(
uuid,uuid,uuid,date,text,
numeric,boolean)
from public;
grant execute on function
public.save_report_sale(
uuid,uuid,uuid,date,text,
numeric,boolean)
to authenticated;
notify pgrst, 'reload schema';
commit;
