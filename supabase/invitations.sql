-- Payroll one-time update: branch address + invitation acceptance + manager transfer.
-- Run the WHOLE file once in Supabase SQL Editor. Safe to run again.
-- Wrapped in a transaction: if anything fails, nothing is half-applied.
begin;

alter table public.branches
  add column if not exists address text;

-- The earlier setup created this function returning citext for email.
-- Drop it first so the corrected text return type can be created on rerun.
drop function if exists public.my_pending_invitations();

create function public.my_pending_invitations()
returns table (
  id uuid,
  org_id uuid,
  org_name text,
  email text,
  role text,
  branch_id uuid,
  expires_at timestamptz
)
as $$
  select
    i.id,
    i.org_id,
    o.name,
    i.email::text,
    i.role,
    i.branch_id,
    i.expires_at
  from public.invitations as i
  join public.organizations as o
    on o.id = i.org_id
  where i.status = 'pending'
    and i.expires_at > now()
    and lower(i.email::text) = lower(coalesce(auth.jwt() ->> 'email', ''))
  order by i.expires_at;
$$
language sql
stable
security definer
set search_path = public;

create or replace function public.accept_invitation(p_invitation uuid)
returns uuid
as $$
declare
  inv public.invitations%rowtype;
  mid uuid;
  my_email text;
begin
  my_email := lower(coalesce(auth.jwt() ->> 'email', ''));

  select *
    into inv
    from public.invitations
   where id = p_invitation
   for update;

  if not found
     or inv.status <> 'pending'
     or inv.expires_at <= now()
     or lower(inv.email::text) <> my_email then
    raise exception 'Invitation is not available for this account';
  end if;

  insert into public.profiles (id, display_name)
  values (auth.uid(), '')
  on conflict (id) do nothing;

  -- Only one manager: a manager invitation transfers the role.
  if inv.role = 'manager' then
    update public.memberships
       set role = 'assistant_manager',
           scope = 'all'
     where org_id = inv.org_id
       and role = 'manager'
       and user_id <> auth.uid();

    update public.organizations
       set manager_id = auth.uid()
     where id = inv.org_id;
  end if;

  insert into public.memberships (org_id, user_id, role, scope, active)
  values (
    inv.org_id,
    auth.uid(),
    inv.role,
    case
      when inv.role in ('manager', 'sales_manager', 'accountant') then 'all'
      when inv.branch_id is not null then 'branch'
      else 'self'
    end,
    true
  )
  on conflict (org_id, user_id) do update
    set role = excluded.role,
        scope = excluded.scope,
        active = true
  returning id into mid;

  if inv.branch_id is not null then
    insert into public.membership_branches (membership_id, branch_id)
    values (mid, inv.branch_id)
    on conflict do nothing;
  end if;

  update public.invitations
     set status = 'accepted'
   where id = inv.id;

  return inv.org_id;
end;
$$
language plpgsql
security definer
set search_path = public;

create or replace function public.transfer_manager(p_org uuid, p_new_manager uuid)
returns void
as $$
begin
  if not (public.is_owner() or public.my_role(p_org) = 'manager') then
    raise exception 'Only the platform owner or current manager can transfer manager';
  end if;

  if not exists (
    select 1
      from public.memberships
     where org_id = p_org
       and user_id = p_new_manager
       and active
  ) then
    raise exception 'New manager is not an active member';
  end if;

  update public.memberships
     set role = 'assistant_manager',
         scope = 'all'
   where org_id = p_org
     and role = 'manager'
     and user_id <> p_new_manager;

  update public.memberships
     set role = 'manager',
         scope = 'all'
   where org_id = p_org
     and user_id = p_new_manager;

  update public.organizations
     set manager_id = p_new_manager
   where id = p_org;
end;
$$
language plpgsql
security definer
set search_path = public;

grant execute on function public.my_pending_invitations() to authenticated;
grant execute on function public.accept_invitation(uuid) to authenticated;
grant execute on function public.transfer_manager(uuid, uuid) to authenticated;

commit;
