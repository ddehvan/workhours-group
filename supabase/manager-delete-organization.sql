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
alter table public.organizations
add column if not exists
blocked boolean not null
default false;
create or replace function
public.delete_organization(p_org uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
if not (
public.is_owner()
or exists (
select 1
from public.memberships m
join public.organizations o
on o.id = m.org_id
where m.org_id = p_org
and m.user_id = auth.uid()
and m.role = 'manager'
and m.active
and not coalesce(o.blocked, false)
)
) then
raise exception 'Not allowed';
end if;
if not exists (
select 1
from public.organizations
where id = p_org
) then
raise exception 'Organization not found';
end if;
if to_regclass(
'public.membership_branches'
) is not null then
delete from public.membership_branches mb
using public.memberships m
where mb.membership_id = m.id
and m.org_id = p_org;
delete from public.membership_branches mb
using public.branches b
where mb.branch_id = b.id
and b.org_id = p_org;
end if;
if to_regclass(
'public.pay_items'
) is not null then
execute
'delete from public.pay_items where org_id = $1'
using p_org;
end if;
if to_regclass(
'public.organization_roles'
) is not null then
execute
'delete from public.organization_roles where org_id = $1'
using p_org;
end if;
delete from public.records
where org_id = p_org;
delete from public.rates
where org_id = p_org;
delete from public.invitations
where org_id = p_org;
delete from public.memberships
where org_id = p_org;
delete from public.branches
where org_id = p_org;
delete from public.closed_months
where org_id = p_org;
if to_regclass(
'public.user_settings'
) is not null then
delete from public.user_settings
where org_id = p_org;
end if;
if to_regclass(
'public.invitee_links'
) is not null then
delete from public.invitee_links
where org_id = p_org;
end if;
if to_regclass(
'public.audit_log'
) is not null then
delete from public.audit_log
where org_id = p_org;
end if;
if to_regclass(
'public.transfers'
) is not null then
delete from public.transfers
where dest_org_id = p_org;
end if;
delete from public.organizations
where id = p_org;
end;
$$;
revoke all on function
public.delete_organization(uuid)
from public;
grant execute on function
public.delete_organization(uuid)
to authenticated;
notify pgrst, 'reload schema';
commit;
