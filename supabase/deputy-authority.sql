-- ورژن 4.28: معاون مدیر هم‌سطح مدیر مجموعه است، با دو استثنا:
-- اطلاعات مدیر را ویرایش نمی‌کند و مالی مدیر را نمی‌بیند.
-- فقط حسابدار به اطلاعات مالی مدیر دسترسی دارد.
begin;

-- The membership table is public.memberships; the old prototype
-- name public.group_members does not exist. Drop any stale trigger
-- or function still referencing it so this file runs cleanly.
-- (to_regclass-safe: never cast the missing name to regclass.)
do $$
declare r record;
begin
  for r in
    select t.tgname, c.relname as tbl
      from pg_trigger t
      join pg_class c on c.oid = t.tgrelid
      join pg_namespace n on n.oid = c.relnamespace
      join pg_proc p on p.oid = t.tgfoid
     where n.nspname = 'public' and not t.tgisinternal
       and p.prosrc ~* '(from|join|into|update|table)[[:space:]]+(public\.)?group_members\M'
  loop
    execute format('drop trigger if exists %I on public.%I', r.tgname, r.tbl);
  end loop;
  for r in
    select p.proname,
           pg_get_function_identity_arguments(p.oid) as args
      from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public'
       and p.proname not in ('role_perms_org',
                             'can_edit_financial_member',
                             'guard_deputy_manager_edit')
       and p.prosrc ~* '(from|join|into|update|table)[[:space:]]+(public\.)?group_members\M'
  loop
    execute format('drop function if exists public.%I(%s) cascade',
                   r.proname, r.args);
  end loop;
end;
$$;

-- Deputy gets manager-level role permissions; accountant gets
-- financial-settings permission (for the manager's financials).
create or replace function public.role_perms_org(p_org uuid, p_role text)
returns jsonb
language plpgsql stable security definer set search_path = public
as $$
declare base jsonb; policy jsonb; invite_roles jsonb;
begin
  base := case
    when p_role in ('manager','assistant_manager') then
      jsonb_build_object('can_invite',true,'manage_access',true,
        'edit_financial_settings',true,'view_members',true,
        'manage_members',true,'view_reports',true,'view_records',true,
        'edit_records',true,'delete_records',true,'view_branches',true,
        'manage_branches',true,'export_payroll',true,'view_invitees',true,
        'view_financial_settings',true,'view_access',true)
    when p_role in ('sales_manager','store_manager','hr') then
      jsonb_build_object('can_invite',p_role='sales_manager',
        'view_members',true,'view_reports',true,'view_records',true,
        'edit_records',true)
    when p_role = 'supervisor' then
      jsonb_build_object('view_members',true,'view_reports',true,
        'view_records',true)
    when p_role = 'accountant' then
      jsonb_build_object('view_members',true,'view_reports',true,
        'export_payroll',true,'edit_financial_settings',true,
        'view_financial_settings',true)
    else coalesce((select coalesce(r.perms,'{}'::jsonb)
        || jsonb_build_object('can_invite',r.can_invite)
        from public.organization_roles r
        where r.org_id = p_org and r.role_key = p_role limit 1),
      '{}'::jsonb)
  end;
  if p_role not in ('manager','assistant_manager') then
    policy := public.role_permissions_policy(p_org);
    if jsonb_typeof(policy -> p_role) = 'object' then
      base := base || (policy -> p_role);
    end if;
    select coalesce((select s.settings -> 'inviteRoles'
      from public.user_settings s
      join public.memberships m
        on m.user_id = s.user_id and m.org_id = s.org_id
      where s.org_id = p_org and m.role = 'manager' and m.active
      limit 1),'{}'::jsonb) into invite_roles;
    if jsonb_typeof(invite_roles -> p_role) = 'boolean' then
      base := base || jsonb_build_object('can_invite',
        (invite_roles ->> p_role)::boolean);
    end if;
  end if;
  if coalesce((base ->> 'can_invite')::boolean,false) then
    base := base || '{"view_invitees":true}'::jsonb; end if;
  if coalesce((base ->> 'manage_members')::boolean,false) then
    base := base || '{"view_members":true}'::jsonb; end if;
  if coalesce((base ->> 'export_payroll')::boolean,false) then
    base := base || '{"view_reports":true}'::jsonb; end if;
  if coalesce((base ->> 'edit_records')::boolean,false)
     or coalesce((base ->> 'delete_records')::boolean,false) then
    base := base || '{"view_records":true}'::jsonb; end if;
  if coalesce((base ->> 'manage_branches')::boolean,false) then
    base := base || '{"view_branches":true}'::jsonb; end if;
  if coalesce((base ->> 'edit_financial_settings')::boolean,false) then
    base := base || '{"view_financial_settings":true}'::jsonb; end if;
  if coalesce((base ->> 'manage_access')::boolean,false) then
    base := base || '{"view_access":true}'::jsonb; end if;
  return base;
end;
$$;
revoke all on function public.role_perms_org(uuid,text) from public;
grant execute on function public.role_perms_org(uuid,text) to authenticated;

-- Financial access: manager all; deputy all except manager;
-- accountant includes manager; others keep rank/inviter rule.
create or replace function public.can_edit_financial_member(p_membership uuid)
returns boolean
language plpgsql stable security definer set search_path = public
as $$
declare me uuid := auth.uid(); target public.memberships; caller public.memberships;
begin
  if me is null or public.is_owner() then return false; end if;
  select * into target from public.memberships
   where id = p_membership and active;
  if not found then return false; end if;
  select * into caller from public.memberships
   where org_id = target.org_id and user_id = me and active;
  if not found then return false; end if;
  if caller.role = 'manager' then return true; end if;
  if caller.role = 'assistant_manager' then
    return target.role <> 'manager';
  end if;
  if caller.role = 'accountant' then return true; end if;
  if target.user_id = me then
    return public.has_financial_permission(target.org_id, me);
  end if;
  if public.role_rank_org(target.org_id, target.role)
     < public.role_rank_org(target.org_id, caller.role) then
    return false;
  end if;
  if exists (select 1 from public.invitee_links l
    where l.org_id = target.org_id and l.inviter_id = me
      and l.invitee_id = target.user_id) then return true; end if;
  if public.is_ancestor_of(target.org_id, me, target.user_id) then
    return true; end if;
  return public.has_financial_permission(target.org_id, me)
    and public.role_rank_org(target.org_id, target.role)
      > public.role_rank_org(target.org_id, caller.role);
end;
$$;
revoke all on function public.can_edit_financial_member(uuid) from public;
grant execute on function public.can_edit_financial_member(uuid) to authenticated;

-- Deputy cannot edit the manager's membership/profile/email.
create or replace function public.guard_deputy_manager_edit()
returns trigger language plpgsql security definer set search_path = public
as $$
declare caller_role text; target_user uuid; target_org uuid;
begin
  if auth.uid() is null or public.is_owner() then return new; end if;
  if tg_table_name = 'memberships' then
    if old.role <> 'manager' or old.user_id = auth.uid() then
      return new; end if;
    target_user := old.user_id; target_org := old.org_id;
  elsif tg_table_name = 'profiles' then
    target_user := old.id;
    if target_user = auth.uid() then return new; end if;
    select org_id into target_org from public.memberships
     where user_id = target_user and role = 'manager' and active limit 1;
    if target_org is null then return new; end if;
  else
    target_user := old.user_id;
    if target_user = auth.uid() then return new; end if;
    select org_id into target_org from public.memberships
     where user_id = target_user and role = 'manager' and active limit 1;
    if target_org is null then return new; end if;
  end if;
  select role into caller_role from public.memberships
   where org_id = target_org and user_id = auth.uid() and active;
  if caller_role = 'assistant_manager' then
    raise exception 'Deputy cannot edit manager information';
  end if;
  return new;
end;
$$;
drop trigger if exists memberships_deputy_guard on public.memberships;
create trigger memberships_deputy_guard
before update on public.memberships
for each row execute function public.guard_deputy_manager_edit();
drop trigger if exists profiles_deputy_guard on public.profiles;
create trigger profiles_deputy_guard
before update on public.profiles
for each row execute function public.guard_deputy_manager_edit();
drop trigger if exists user_emails_deputy_guard on public.user_emails;
create trigger user_emails_deputy_guard
before update on public.user_emails
for each row execute function public.guard_deputy_manager_edit();

notify pgrst, 'reload schema';
commit;
