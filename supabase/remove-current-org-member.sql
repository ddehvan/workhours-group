-- Version 4.60: deleting a member removes only that person's
-- membership in the current organization. Their account, records,
-- and memberships in other organizations stay. Whole-account
-- member deletion is removed everywhere. Run once in Supabase
-- SQL Editor; idempotent.
-- Live schema only: public.memberships(id uuid, org_id uuid,
-- user_id uuid). Do not create parallel organization_memberships
-- or organization_invites tables, and do not use bigint org ids.

begin;

-- Live-schema guard (4.62): work against the real tables
-- public.memberships / public.records / public.profiles
-- (display_name). Optional columns are added only if missing;
-- no parallel organization_memberships/organization_invites
-- tables and no bigint organization ids are ever created.
do $$
declare r record;
begin
  for r in select * from (values
    ('profiles','display_name','text not null default '''''),
    ('profiles','first_name','text not null default '''''),
    ('profiles','last_name','text not null default '''''),
    ('profiles','platform_owner','boolean not null default false'),
    ('memberships','role','text not null default ''employee'''),
    ('memberships','scope','text not null default ''self'''),
    ('memberships','active','boolean not null default true'),
    ('memberships','invited_by','uuid'),
    ('organizations','manager_id','uuid'),
    ('organizations','blocked','boolean not null default false'),
    ('records','org_id','uuid'),
    ('rates','org_id','uuid'),
    ('closed_months','org_id','uuid'),
    ('pay_items','org_id','uuid'),
    ('organization_roles','org_id','uuid'),
    ('user_settings','org_id','uuid'),
    ('audit_log','org_id','uuid'),
    ('transfers','dest_org_id','uuid'),
    ('invitations','status','text not null default ''pending'''),
    ('invitee_links','org_id','uuid'),
    ('invitee_links','invitee_id','uuid'),
    ('invitee_links','inviter_id','uuid'),
    ('invitee_links','email','text'),
    ('invitee_links','invitee_name','text'),
    ('invitee_links','role','text'),
    ('invitee_links','updated_at','timestamptz not null default now()')
  ) as v(tbl,col,defn) loop
    if to_regclass('public.'||r.tbl) is not null then
      execute format('alter table public.%I add column if not exists %I %s',
                     r.tbl, r.col, r.defn);
    end if;
  end loop;
end;
$$;

do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'memberships'
      and column_name in ('id', 'org_id', 'user_id')
      and data_type <> 'uuid'
  ) or (
    select count(*)
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'memberships'
      and column_name in ('id', 'org_id', 'user_id')
      and data_type = 'uuid'
  ) <> 3 then
    raise exception 'Live memberships uuid schema not found';
  end if;
end;
$$;

create or replace function public.cleanup_removed_org_member(
  p_org uuid, p_user uuid, p_email text)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  delete from public.invitations
  where org_id = p_org
    and status = 'pending'
    and p_email is not null and p_email <> ''
    and lower(email::text) = lower(p_email);

  delete from public.invitee_links
  where org_id = p_org
    and ((p_user is not null and invitee_id = p_user)
      or (p_email is not null and p_email <> ''
          and lower(email) = lower(p_email)));
end;
$$;
revoke all on function
  public.cleanup_removed_org_member(uuid, uuid, text) from public;

create or replace function public.remove_descendant_org(
  p_membership uuid, p_target_membership uuid)
returns void
language plpgsql security definer set search_path = public
as $$
declare anchor public.memberships%rowtype;
        t public.memberships%rowtype;
        v_email text;
begin
  if not public.can_manage_descendant(p_membership) then
    raise exception 'Not allowed';
  end if;
  select * into anchor from public.memberships where id = p_membership;
  select * into t from public.memberships
  where id = p_target_membership;
  if not found or t.user_id <> anchor.user_id then
    raise exception 'Not found';
  end if;
  if not public.is_owner() and t.org_id <> anchor.org_id then
    raise exception 'Not allowed';
  end if;
  select lower(email) into v_email from auth.users where id = t.user_id;
  if t.role = 'manager' then
    update public.organizations set manager_id = null
    where id = t.org_id and manager_id = t.user_id;
  end if;
  delete from public.memberships where id = t.id;
  perform public.cleanup_removed_org_member(t.org_id, t.user_id, v_email);
end;
$$;
revoke all on function public.remove_descendant_org(uuid, uuid)
  from public;
grant execute on function public.remove_descendant_org(uuid, uuid)
  to authenticated;

create or replace function public.remove_invitee_link_org(
  p_link uuid, p_target_membership uuid)
returns void
language plpgsql security definer set search_path = public
as $$
declare l public.invitee_links%rowtype;
        t public.memberships%rowtype;
        v_email text;
begin
  l := public.my_invitee_link(p_link);
  select * into t from public.memberships
  where id = p_target_membership;
  if not found or t.user_id <> l.invitee_id then
    raise exception 'Not found';
  end if;
  if not public.is_owner() and t.org_id <> l.org_id then
    raise exception 'Not allowed';
  end if;
  select lower(email) into v_email from auth.users where id = t.user_id;
  if t.role = 'manager' then
    update public.organizations set manager_id = null
    where id = t.org_id and manager_id = l.invitee_id;
  end if;
  delete from public.memberships where id = t.id;
  perform public.cleanup_removed_org_member(
    t.org_id, t.user_id, coalesce(v_email, l.email));
end;
$$;
revoke all on function public.remove_invitee_link_org(uuid, uuid)
  from public;
grant execute on function public.remove_invitee_link_org(uuid, uuid)
  to authenticated;

create or replace function public.remove_invitee_link_current_org(
  p_link uuid, p_org uuid)
returns void
language plpgsql security definer set search_path = public
as $$
declare l public.invitee_links%rowtype;
        t public.memberships%rowtype;
        v_email text;
begin
  select * into l from public.invitee_links
  where id = p_link and inviter_id = auth.uid();
  if not found or l.org_id is distinct from p_org then
    raise exception 'Not found';
  end if;
  if l.invitee_id = auth.uid() then
    raise exception 'Not allowed';
  end if;
  if exists (select 1 from public.profiles p
             where p.id = l.invitee_id and p.platform_owner) then
    raise exception 'Not allowed';
  end if;

  select * into t from public.memberships
  where org_id = p_org and user_id = l.invitee_id;

  if found then
    if t.role = 'manager' and not public.is_owner() then
      raise exception 'Not allowed';
    end if;
    if not public.is_owner()
       and coalesce(public.my_role(p_org), '') not in
           ('manager', 'assistant_manager')
       and not public.is_ancestor_of(p_org, l.invitee_id) then
      raise exception 'Not allowed';
    end if;
    select lower(email) into v_email
    from auth.users where id = t.user_id;
    if t.role = 'manager' then
      update public.organizations set manager_id = null
      where id = p_org and manager_id = t.user_id;
    end if;
    delete from public.memberships where id = t.id;
  end if;

  perform public.cleanup_removed_org_member(
    p_org, l.invitee_id, coalesce(v_email, l.email));
end;
$$;
revoke all on function
  public.remove_invitee_link_current_org(uuid, uuid) from public;
grant execute on function
  public.remove_invitee_link_current_org(uuid, uuid) to authenticated;

drop function if exists public.delete_descendant_user(uuid);
drop function if exists public.delete_my_invitee_link(uuid);

notify pgrst, 'reload schema';
commit;
