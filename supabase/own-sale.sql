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
if v_row.type <> 'sale'
or v_row.org_id is null
or v_row.user_id <> auth.uid() then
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
