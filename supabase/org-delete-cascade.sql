-- ورژن 2.58: وقتی مجموعه پاک میشود شعبه ها و همه چیز مربوط به
-- شعبه ها باید حذف شوند (Davoud Dec 21, 2026).
-- Deleting an organization deletes its branches and everything
-- related: memberships, branch scopes, invitations, records,
-- rates, closed months, per-user settings, invitee links, audit
-- rows and transfers. Most tables already cascade from
-- organizations, but invitee_links / audit_log / transfers carry
-- a plain org id, so delete_organization now removes every
-- related row explicitly, in one transaction.
-- Run once in Supabase SQL Editor; idempotent.
begin;

create or replace function public.delete_organization(p_org uuid)
returns void
as $$
begin
  if not (public.is_owner() or exists (select 1 from public.memberships m join public.organizations o on o.id=m.org_id where m.org_id=p_org and m.user_id=auth.uid() and m.role='manager' and m.active and not coalesce(o.blocked,false))) then
    raise exception 'Not allowed';
  end if;
  if not exists (select 1 from public.organizations where id = p_org) then
    raise exception 'Organization not found';
  end if;

  -- Branch scopes first (membership_branches joins both sides).
  if to_regclass('public.membership_branches') is not null then
    delete from public.membership_branches mb
    using public.memberships m
    where mb.membership_id = m.id and m.org_id = p_org;
    delete from public.membership_branches mb
    using public.branches b
    where mb.branch_id = b.id and b.org_id = p_org;
  end if;

  delete from public.records where org_id = p_org;
  delete from public.rates where org_id = p_org;
  delete from public.invitations where org_id = p_org;
  delete from public.memberships where org_id = p_org;
  delete from public.branches where org_id = p_org;
  delete from public.closed_months where org_id = p_org;

  if to_regclass('public.user_settings') is not null then
    delete from public.user_settings where org_id = p_org;
  end if;
  if to_regclass('public.invitee_links') is not null then
    delete from public.invitee_links where org_id = p_org;
  end if;
  if to_regclass('public.audit_log') is not null then
    delete from public.audit_log where org_id = p_org;
  end if;
  if to_regclass('public.transfers') is not null then
    delete from public.transfers where dest_org_id = p_org;
  end if;

  delete from public.organizations where id = p_org;
end;
$$
language plpgsql
security definer
set search_path = public;

grant execute on function public.delete_organization(uuid) to authenticated;

commit;
