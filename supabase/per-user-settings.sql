-- ورژن 2.51: همه تنظیمات مختص کاربر است و جدا ذخیره می‌شود
-- (Davoud Dec 20 2026: «همه تنظیمات باید مختص کاربر باشد و جدا
-- ذخیره شود. کاربر ۲ تنظیمات را دستکاری میکند تنظیمات کاربر ۱
-- به هم میخورد. دسترسی ها نباید برای همه کاربران نمایش داده
-- شود و باید شخصی سازی شود. مدیر فروش اصلا تنظیمات ندارد»).
--
-- Before: invite-role checkboxes and the invitation template lived
-- in organizations.payroll_rules, shared by everyone, so the
-- organization manager (user 2) changing them changed what the
-- program manager (user 1) saw, and vice versa.
--
-- Now: one public.user_settings row per user + organization,
-- RLS own-row only. Each مدیر برنامه / مدیر مجموعه has his own
-- copy (inviteRoles, inviteTemplates, inviteTemplateLang) and
-- only sees/edits his own in Settings. مدیر فروش and every other
-- role have no Settings tab at all (app), and cannot read or
-- write anyone's settings here either.
--
-- Policy: the مدیر مجموعه's own inviteRoles copy governs whether
-- his members may invite (can_invite_role reads the manager's
-- row). The مدیر برنامه's copy is his personal default and does
-- not overwrite the manager's. Legacy payroll_rules is only the
-- seed/fallback until a personal copy exists.
-- Run once in Supabase SQL Editor; idempotent.
begin;

create table if not exists public.user_settings (
  user_id uuid not null references public.profiles(id) on delete cascade,
  org_id uuid not null references public.organizations(id) on delete cascade,
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, org_id)
);

alter table public.user_settings enable row level security;

drop policy if exists user_settings_own on public.user_settings;
create policy user_settings_own on public.user_settings
for all
using (user_id = auth.uid())
with check (user_id = auth.uid());

revoke all on public.user_settings from anon;
grant select, insert, update, delete on public.user_settings to authenticated;

-- Seed a personal copy for the program manager and for each
-- organization manager from the legacy shared settings, so
-- nobody loses their current checkboxes/template. From here the
-- copies diverge: changing one never touches the other.
insert into public.user_settings (user_id, org_id, settings)
select p.id, o.id,
  jsonb_strip_nulls(jsonb_build_object(
    'inviteRoles', o.payroll_rules -> 'inviteRoles',
    'inviteTemplates', o.payroll_rules -> 'inviteTemplates',
    'inviteTemplateLang', o.payroll_rules -> 'inviteTemplateLang'))
from public.profiles p
cross join public.organizations o
where p.platform_owner
on conflict (user_id, org_id) do nothing;

insert into public.user_settings (user_id, org_id, settings)
select m.user_id, o.id,
  jsonb_strip_nulls(jsonb_build_object(
    'inviteRoles', o.payroll_rules -> 'inviteRoles',
    'inviteTemplates', o.payroll_rules -> 'inviteTemplates',
    'inviteTemplateLang', o.payroll_rules -> 'inviteTemplateLang'))
from public.memberships m
join public.organizations o on o.id = m.org_id
where m.role = 'manager' and m.active
on conflict (user_id, org_id) do nothing;

-- Effective invite-role policy for an organization: the
-- مدیر مجموعه's personal copy, else the legacy shared value.
create or replace function public.effective_invite_roles(p_org uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select case
    when public.is_owner() or public.is_member(p_org) then
      coalesce(
        (select us.settings -> 'inviteRoles'
         from public.user_settings us
         join public.memberships m
           on m.user_id = us.user_id and m.org_id = us.org_id
          and m.role = 'manager' and m.active
         where us.org_id = p_org
           and us.settings ? 'inviteRoles'
         order by us.updated_at desc
         limit 1),
        (select o.payroll_rules -> 'inviteRoles'
         from public.organizations o where o.id = p_org),
        '{}'::jsonb)
    else '{}'::jsonb
  end;
$$;
revoke all on function public.effective_invite_roles(uuid) from public;
grant execute on function public.effective_invite_roles(uuid) to authenticated;

create or replace function public.can_invite_role(p_org uuid, p_role text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    when p_role = 'manager' then true
    else coalesce(
      (public.effective_invite_roles(p_org) ->> p_role)::boolean,
      p_role = 'sales_manager')
  end;
$$;
revoke all on function public.can_invite_role(uuid, text) from public;
grant execute on function public.can_invite_role(uuid, text) to authenticated;

-- The organization row itself (name/currency/timezone and the
-- legacy shared settings) is the program manager's only. An
-- organization manager no longer updates it, so he cannot change
-- shared settings under user 1; his own settings live above.
drop policy if exists orgs_manager_update on public.organizations;
drop policy if exists orgs_owner_update on public.organizations;
create policy orgs_owner_update on public.organizations
for update
using (public.is_owner())
with check (public.is_owner());

commit;
