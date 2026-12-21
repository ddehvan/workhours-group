-- ورژن 2.46: سلسله‌مراتب نقش‌ها از بالا به پایین (Davoud Dec 20
-- 2026: «سلسله مراتب نقش ها از بالا به پایین مدیر برنامه مدیر
-- مجموعه بعد معاون و مدیر های ریز و حسابدار و غیره»):
--   مدیر برنامه (platform owner, is_owner)
--   > مدیر مجموعه (manager)
--   > معاون مدیر (assistant_manager)
--   > مدیر فروش (sales_manager)
--   > مدیر فروشگاه (store_manager)
--   > سرپرست (supervisor)
--   > حسابدار (accountant)
--   > کارمند (employee)
-- Invite: only roles below one's own (accountant included, no
-- manager-only exception). Member lists order by this rank.
-- Run once in Supabase SQL Editor; idempotent.
begin;

create or replace function public.role_rank(p_role text)
returns int
language sql
immutable
as $$
  select case p_role
    when 'manager' then 0
    when 'assistant_manager' then 1
    when 'sales_manager' then 2
    when 'store_manager' then 3
    when 'supervisor' then 4
    when 'accountant' then 5
    when 'employee' then 6
    else 99
  end;
$$;

-- Same invitations policy as member-permissions.sql, with the
-- hierarchy rule: any permitted inviter may invite every role
-- below their own, accountant included.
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
    and public.can_invite_member(org_id, auth.uid())
    and invited_by = auth.uid()
    and role <> 'manager'
    and public.role_rank(role) > public.role_rank(public.my_role(org_id))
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
    and public.can_invite_member(org_id, auth.uid())
    and invited_by = auth.uid()
    and role <> 'manager'
    and (
      public.role_rank(role) > public.role_rank(public.my_role(org_id))
      or (public.my_role(org_id) = 'employee' and role = 'employee')
    )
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

commit;
