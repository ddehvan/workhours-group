-- ورژن 2.52: با اینکه تیک دعوت مدیر فروش برداشته می‌شود باز هم
-- مدیر فروش می‌تواند دعوت کند (Davoud Dec 20 2026).
--
-- Cause: invite-role checkboxes are an organization access
-- policy, but ورژن 2.51 stored a separate copy per user and only
-- the مدیر مجموعه's copy governed members. Unchecking مدیر فروش
-- in the مدیر برنامه's personal copy changed nothing for the
-- sales manager. Personal settings (previous-app menu, template)
-- stay per user; this one policy now has ONE governing copy:
-- the مدیر مجموعه's user_settings row. Both مدیر برنامه and
-- مدیر مجموعه see that governing copy in Settings and save to
-- it through set_effective_invite_roles, so unchecking applies
-- immediately in the UI, the invitations RLS policy, the email
-- check and the send-invite-email function. A per-person
-- exception (memberships.perms.can_invite boolean) still wins,
-- but only when explicitly set; absent = this policy.
-- Run once in Supabase SQL Editor; idempotent. Requires
-- per-user-settings.sql (user_settings table) first.
begin;

-- Governing policy: مدیر مجموعه's copy, else legacy shared value.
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

-- Save the governing copy. Only مدیر برنامه or مدیر مجموعه.
-- Writes into the مدیر مجموعه's row (merging, so his personal
-- template/personalSettings in the same row are untouched).
-- No active manager yet: the caller's own row governs via the
-- legacy fallback below until a manager exists.
create or replace function public.set_effective_invite_roles(
  p_org uuid, p_roles jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_manager uuid;
  v_target uuid;
begin
  if not (public.is_owner() or public.my_role(p_org) = 'manager') then
    raise exception 'Not allowed';
  end if;
  select m.user_id into v_manager
  from public.memberships m
  where m.org_id = p_org and m.role = 'manager' and m.active
  limit 1;
  v_target := coalesce(v_manager, auth.uid());
  insert into public.user_settings (user_id, org_id, settings)
  values (v_target, p_org,
    jsonb_build_object('inviteRoles', coalesce(p_roles, '{}'::jsonb)))
  on conflict (user_id, org_id) do update
    set settings = public.user_settings.settings
          || jsonb_build_object('inviteRoles', coalesce(p_roles, '{}'::jsonb)),
        updated_at = now();
  if v_manager is null then
    -- Nobody's row governs yet; keep the legacy fallback in sync
    -- so members are governed immediately too.
    update public.organizations
    set payroll_rules = coalesce(payroll_rules, '{}'::jsonb)
          || jsonb_build_object('inviteRoles', coalesce(p_roles, '{}'::jsonb))
    where id = p_org;
  end if;
  return public.effective_invite_roles(p_org);
end;
$$;
revoke all on function public.set_effective_invite_roles(uuid, jsonb) from public;
grant execute on function public.set_effective_invite_roles(uuid, jsonb)
  to authenticated;

-- Role default from the governing policy. Sales manager is on
-- only when the key was never set; an explicit false is final.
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

-- One member: explicit per-person exception first, else policy.
create or replace function public.can_invite_member(
  p_org uuid, p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((
    select case
      when m.role = 'manager' then true
      when jsonb_typeof(m.perms -> 'can_invite') = 'boolean'
        then (m.perms ->> 'can_invite')::boolean
      else public.can_invite_role(p_org, m.role)
    end
    from public.memberships m
    where m.org_id = p_org and m.user_id = p_user and m.active
    limit 1), false);
$$;
revoke all on function public.can_invite_member(uuid, uuid) from public;
grant execute on function public.can_invite_member(uuid, uuid)
  to authenticated;

commit;
