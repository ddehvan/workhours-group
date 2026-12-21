-- ورژن 2.39: مدیر فروش هم امکان دعوت دارد (Davoud Dec 20 2026:
-- «مدیر فروش امکان دعوت ندارد؟»).
-- Sales manager can invite within his organization; if his
-- membership scope is 'branch', only into his own بخش‌ها, and only
-- roles below his own (no manager / sales_manager / accountant).
-- معاون مدیر (assistant_manager) and حسابدار (accountant) cannot
-- invite. Run once in Supabase SQL Editor; idempotent.
begin;

drop policy if exists invitations_manager on public.invitations;
create policy invitations_manager
on public.invitations
for all
using (
  (public.is_owner() and invited_by = auth.uid())
  or (
    not public.is_owner()
    and public.is_member(org_id)
    and public.my_role(org_id) = 'manager'
    and role <> 'manager'
  )
  or (
    not public.is_owner()
    and public.is_member(org_id)
    and public.my_role(org_id) = 'sales_manager'
    and invited_by = auth.uid()
    and role in ('store_manager','supervisor','assistant_manager','employee')
  )
)
with check (
  (public.is_owner() and invited_by = auth.uid())
  or (
    not public.is_owner()
    and public.is_member(org_id)
    and public.my_role(org_id) = 'manager'
    and role <> 'manager'
  )
  or (
    not public.is_owner()
    and public.is_member(org_id)
    and public.my_role(org_id) = 'sales_manager'
    and invited_by = auth.uid()
    and role in ('store_manager','supervisor','assistant_manager','employee')
    and (
      not exists (
        select 1 from public.memberships m
        where m.org_id = org_id and m.user_id = auth.uid()
          and m.active and m.scope = 'branch'
      )
      or exists (
        select 1
        from public.memberships m
        join public.membership_branches mb on mb.membership_id = m.id
        where m.org_id = org_id and m.user_id = auth.uid()
          and m.active and mb.branch_id = branch_id
      )
    )
  )
);

-- Email tick check (ورژن 2.38) also answers a sales manager.
create or replace function public.email_has_account(p_email text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    when public.is_owner()
      or exists (select 1 from public.memberships m
                 where m.user_id = auth.uid()
                   and m.role in ('manager','sales_manager'))
    then
      exists (select 1 from auth.users u where lower(u.email) = lower(p_email))
      or exists (select 1 from public.user_emails e where lower(e.email) = lower(p_email))
      or exists (
        select 1
        from public.memberships m
        join public.user_emails e on e.user_id = m.user_id
        where lower(e.email) = lower(p_email)
      )
    else false
  end;
$$;
revoke all on function public.email_has_account(text) from public;
grant execute on function public.email_has_account(text) to authenticated;

commit;
