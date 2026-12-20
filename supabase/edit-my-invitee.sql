-- ورژن 2.18: ویرایش دعوت‌شده‌ی مدیر برنامه (نام، تلفن، جنسیت، نقش، بخش)
-- Run once in Supabase SQL Editor (project workhours-group).
-- Only the platform owner, only for a member he invited (or the
-- organization manager, who is always his invitee), never himself.
create or replace function public.update_my_invitee(
  p_membership uuid,
  p_first_name text,
  p_last_name text,
  p_phone text,
  p_gender text,
  p_role text,
  p_branch uuid
)
returns void
as $$
declare
  m public.memberships%rowtype;
begin
  if not public.is_owner() then
    raise exception 'Only the platform manager can edit invitees';
  end if;
  select * into m from public.memberships where id = p_membership;
  if not found then
    raise exception 'Membership not found';
  end if;
  if m.user_id = auth.uid() then
    raise exception 'You cannot edit yourself here';
  end if;
  if not (m.invited_by = auth.uid() or m.role = 'manager') then
    raise exception 'Not your invitee';
  end if;
  if p_role not in ('manager','sales_manager','accountant','store_manager','supervisor','assistant_manager','employee') then
    raise exception 'Bad role';
  end if;
  if coalesce(p_gender,'') not in ('','female','male','prefer_not_to_say') then
    raise exception 'Bad gender';
  end if;
  if p_branch is not null and not exists (
    select 1 from public.branches b where b.id = p_branch and b.org_id = m.org_id
  ) then
    raise exception 'Branch is not in this organization';
  end if;

  update public.profiles
  set first_name = coalesce(p_first_name,''),
      last_name  = coalesce(p_last_name,''),
      phone      = coalesce(p_phone,''),
      gender     = coalesce(p_gender,''),
      display_name = btrim(coalesce(p_first_name,'') || ' ' || coalesce(p_last_name,''))
  where id = m.user_id;

  update public.memberships
  set role = p_role,
      scope = case
        when p_role in ('manager','sales_manager','accountant') then 'all'
        when p_branch is not null then 'branch'
        else 'self' end
  where id = m.id;

  delete from public.membership_branches where membership_id = m.id;
  if p_branch is not null then
    insert into public.membership_branches (membership_id, branch_id)
    values (m.id, p_branch)
    on conflict do nothing;
  end if;

  if p_role = 'manager' then
    update public.organizations set manager_id = m.user_id where id = m.org_id;
  elsif m.role = 'manager' then
    update public.organizations set manager_id = null
    where id = m.org_id and manager_id = m.user_id;
  end if;
end;
$$
language plpgsql
security definer
set search_path = public;
grant execute on function public.update_my_invitee(uuid,text,text,text,text,text,uuid) to authenticated;
