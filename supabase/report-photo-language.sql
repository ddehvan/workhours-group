-- Shared organization/department language for clock-photo/report
-- and invitations. Idempotent; run once in Supabase SQL Editor.
-- مدیر برنامه sets the organization default. Each department
-- inherits it while branches.default_language is null; مدیر
-- مجموعه or an authorized branch editor may store an explicit
-- department value. Sender invitation language remains per invite.
begin;

alter table public.branches
add column if not exists default_language text;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'branches_default_language_check'
      and conrelid = 'public.branches'::regclass
  ) then
    alter table public.branches
    add constraint branches_default_language_check
    check (
      default_language is null
      or default_language in
        ('en','fr','tr','fa','az','es','ru','ar','pa','hi','zh','it','tl','uk')
    );
  end if;
end $$;

-- Preserve the existing organization language as the one shared
-- default and mirror legacy keys for older clients.
update public.organizations
set payroll_rules =
  coalesce(payroll_rules, '{}'::jsonb)
  || jsonb_build_object(
       'sharedLanguage', coalesce(
         nullif(payroll_rules ->> 'sharedLanguage', ''),
         nullif(payroll_rules ->> 'organizationLanguage', ''),
         nullif(payroll_rules ->> 'inviteDefaultLanguage', ''),
         nullif(payroll_rules ->> 'inviteTemplateLang', ''),
         'en'),
       'organizationLanguage', coalesce(
         nullif(payroll_rules ->> 'sharedLanguage', ''),
         nullif(payroll_rules ->> 'organizationLanguage', ''),
         nullif(payroll_rules ->> 'inviteDefaultLanguage', ''),
         nullif(payroll_rules ->> 'inviteTemplateLang', ''),
         'en'),
       'inviteTemplateLang', coalesce(
         nullif(payroll_rules ->> 'sharedLanguage', ''),
         nullif(payroll_rules ->> 'organizationLanguage', ''),
         nullif(payroll_rules ->> 'inviteDefaultLanguage', ''),
         nullif(payroll_rules ->> 'inviteTemplateLang', ''),
         'en'))
where coalesce(
        nullif(payroll_rules ->> 'sharedLanguage', ''),
        nullif(payroll_rules ->> 'organizationLanguage', ''),
        nullif(payroll_rules ->> 'inviteDefaultLanguage', ''),
        nullif(payroll_rules ->> 'inviteTemplateLang', '')) not in
      ('en','fr','tr','fa','az','es','ru','ar','pa','hi','zh','it','tl','uk')
   or payroll_rules ->> 'sharedLanguage' is distinct from
      coalesce(
        nullif(payroll_rules ->> 'sharedLanguage', ''),
        nullif(payroll_rules ->> 'organizationLanguage', ''),
        nullif(payroll_rules ->> 'inviteDefaultLanguage', ''),
        nullif(payroll_rules ->> 'inviteTemplateLang', ''),
        'en');

-- Only مدیر برنامه may change the organization shared default.
-- Other payroll_rules edits (invite roles/templates) stay allowed
-- under their existing policies/RPCs.
create or replace function public.guard_organization_shared_language()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  old_lang text;
  new_lang text;
begin
  if auth.uid() is null or public.is_owner() then return new; end if;
  old_lang := coalesce(
    nullif(old.payroll_rules ->> 'sharedLanguage', ''),
    nullif(old.payroll_rules ->> 'organizationLanguage', ''),
    nullif(old.payroll_rules ->> 'inviteDefaultLanguage', ''),
    nullif(old.payroll_rules ->> 'inviteTemplateLang', ''));
  new_lang := coalesce(
    nullif(new.payroll_rules ->> 'sharedLanguage', ''),
    nullif(new.payroll_rules ->> 'organizationLanguage', ''),
    nullif(new.payroll_rules ->> 'inviteDefaultLanguage', ''),
    nullif(new.payroll_rules ->> 'inviteTemplateLang', ''));
  if old_lang is distinct from new_lang then
    raise exception 'not_allowed';
  end if;
  return new;
end;
$$;
drop trigger if exists organizations_guard_shared_language
  on public.organizations;
create trigger organizations_guard_shared_language
before update of payroll_rules on public.organizations
for each row
execute function public.guard_organization_shared_language();

create or replace function public.can_edit_branch_language(p_org uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  caller public.memberships;
begin
  if auth.uid() is null or public.is_owner() then return false; end if;
  select * into caller
  from public.memberships
  where org_id = p_org and user_id = auth.uid() and active;
  if not found then return false; end if;
  if caller.role = 'manager' then return true; end if;
  return coalesce(
    (public.member_perms_org(caller.id) ->> 'manage_branches')::boolean,
    false);
end;
$$;
revoke all on function public.can_edit_branch_language(uuid) from public;
grant execute on function public.can_edit_branch_language(uuid)
  to authenticated;

create or replace function public.guard_branch_default_language()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then return new; end if;
  if tg_op = 'INSERT' then
    if new.default_language is not null
       and not public.can_edit_branch_language(new.org_id) then
      raise exception 'not_allowed';
    end if;
  elsif old.default_language is distinct from new.default_language
        or old.org_id is distinct from new.org_id then
    if not public.can_edit_branch_language(old.org_id)
       or not public.can_edit_branch_language(new.org_id) then
      raise exception 'not_allowed';
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists branches_guard_default_language
  on public.branches;
create trigger branches_guard_default_language
before insert or update of default_language, org_id
on public.branches
for each row
execute function public.guard_branch_default_language();

-- Template text remains manager-editable in تنظیمات > پیام دعوت.
-- p_language only identifies which template was edited; it does
-- not set an organization default anymore.
create or replace function
public.effective_invite_message_settings(p_org uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_org public.organizations;
  v_manager_settings jsonb;
  v_language text;
  v_templates jsonb;
begin
  if not (public.is_owner() or public.is_member(p_org)) then
    return '{}'::jsonb;
  end if;
  select * into v_org from public.organizations where id = p_org;
  if not found then return '{}'::jsonb; end if;

  select us.settings into v_manager_settings
  from public.user_settings us
  join public.memberships m
    on m.user_id = us.user_id
   and m.org_id = us.org_id
   and m.role = 'manager'
   and m.active
  where us.org_id = p_org
    and us.settings ? 'inviteTemplates'
  order by us.updated_at desc
  limit 1;

  v_language := coalesce(
    nullif(v_org.payroll_rules ->> 'sharedLanguage', ''),
    nullif(v_org.payroll_rules ->> 'organizationLanguage', ''),
    nullif(v_org.payroll_rules ->> 'inviteDefaultLanguage', ''),
    nullif(v_org.payroll_rules ->> 'inviteTemplateLang', ''));
  if v_language not in
    ('en','fr','tr','fa','az','es','ru','ar','pa','hi','zh','it','tl','uk')
  then v_language := null; end if;

  v_templates :=
    coalesce(v_org.payroll_rules -> 'inviteTemplates', '{}'::jsonb)
    || coalesce(v_manager_settings -> 'inviteTemplates', '{}'::jsonb);

  return jsonb_strip_nulls(jsonb_build_object(
    'inviteTemplateLang', v_language,
    'inviteTemplates', v_templates));
end;
$$;
revoke all on function
  public.effective_invite_message_settings(uuid) from public;
grant execute on function
  public.effective_invite_message_settings(uuid) to authenticated;

create or replace function
public.set_invite_message_settings(
  p_org uuid,
  p_language text,
  p_templates jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_manager uuid;
  v_target uuid;
  v_key text;
  v_value jsonb;
begin
  if p_language not in
    ('en','fr','tr','fa','az','es','ru','ar','pa','hi','zh','it','tl','uk')
  then raise exception 'bad_invite_language'; end if;
  if p_templates is null or jsonb_typeof(p_templates) <> 'object' then
    raise exception 'bad_invite_templates';
  end if;
  for v_key, v_value in select key, value from jsonb_each(p_templates)
  loop
    if v_key not in
      ('en','fr','tr','fa','az','es','ru','ar','pa','hi','zh','it','tl','uk')
       or jsonb_typeof(v_value) <> 'string'
       or length(v_value #>> '{}') > 10000
    then raise exception 'bad_invite_templates'; end if;
  end loop;

  if not (public.is_owner() or public.my_role(p_org) = 'manager') then
    raise exception 'not_allowed';
  end if;

  if public.my_role(p_org) = 'manager' then
    v_target := auth.uid();
  else
    select m.user_id into v_manager
    from public.memberships m
    where m.org_id = p_org and m.role = 'manager' and m.active
    order by m.id
    limit 1;
    v_target := coalesce(v_manager, auth.uid());
  end if;

  insert into public.user_settings (user_id, org_id, settings)
  values (v_target, p_org,
    jsonb_build_object('inviteTemplates', p_templates))
  on conflict (user_id, org_id) do update
    set settings = (public.user_settings.settings - 'inviteTemplateLang')
          || jsonb_build_object('inviteTemplates', p_templates),
        updated_at = now();

  if v_manager is null and public.is_owner() then
    update public.organizations
    set payroll_rules =
      coalesce(payroll_rules, '{}'::jsonb)
      || jsonb_build_object('inviteTemplates', p_templates)
    where id = p_org;
  end if;

  return public.effective_invite_message_settings(p_org);
end;
$$;
revoke all on function
  public.set_invite_message_settings(uuid, text, jsonb) from public;
grant execute on function
  public.set_invite_message_settings(uuid, text, jsonb) to authenticated;

-- Remove the superseded per-employee model if an earlier draft of
-- this file was ever run. Legacy personal photoLang in
-- user_settings is left untouched as a last fallback.
drop trigger if exists memberships_guard_report_photo_language
  on public.memberships;
drop function if exists public.set_member_report_photo_language(uuid, text);
drop function if exists public.member_report_photo_languages(uuid);
drop function if exists public.can_set_report_photo_language(uuid);
drop function if exists public.guard_report_photo_language();
alter table public.memberships
drop column if exists report_photo_language;

notify pgrst, 'reload schema';
commit;
