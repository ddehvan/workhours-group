-- ورژن 4.29: only one مدیر مجموعه per organization.
-- Promoting a member to manager demotes the previous manager
-- to معاون مدیر (assistant_manager) automatically, on every
-- path (edit invitee, edit member, accept invitation).
-- Also repairs organizations that currently have two managers:
-- the one recorded as organizations.manager_id stays manager,
-- the others become معاون مدیر.
begin;

create or replace function public.enforce_one_manager()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role = 'manager' then
    with demoted as (
      update public.memberships
         set role = 'assistant_manager', scope = 'all'
       where org_id = new.org_id
         and role = 'manager'
         and id <> new.id
      returning user_id)
    update public.invitee_links l
       set role = 'assistant_manager', updated_at = now()
      from demoted d
     where l.org_id = new.org_id and l.invitee_id = d.user_id;
    update public.organizations
       set manager_id = new.user_id
     where id = new.org_id;
  end if;
  return new;
end;
$$;

drop trigger if exists memberships_one_manager on public.memberships;
create trigger memberships_one_manager
after insert or update of role on public.memberships
for each row
when (new.role = 'manager')
execute function public.enforce_one_manager();

-- Repair existing duplicates: keep organizations.manager_id
-- (or the first manager membership) and demote the rest.
update public.memberships m
   set role = 'assistant_manager', scope = 'all'
 where m.role = 'manager'
   and exists (
     select 1
       from public.memberships x
       join public.organizations o on o.id = x.org_id
      where x.org_id = m.org_id
        and x.role = 'manager'
        and x.id <> m.id
        and (
          o.manager_id = x.user_id
          or (
            (o.manager_id is null
             or not exists (
               select 1 from public.memberships y
                where y.org_id = m.org_id
                  and y.role = 'manager'
                  and y.user_id = o.manager_id))
            and x.id::text < m.id::text
          )
        )
   );

update public.organizations o
   set manager_id = (
     select m.user_id from public.memberships m
      where m.org_id = o.id and m.role = 'manager'
      order by m.id::text
      limit 1)
 where exists (
   select 1 from public.memberships m
    where m.org_id = o.id and m.role = 'manager');

-- Keep invitee-link roles in step with repaired memberships.
update public.invitee_links l
   set role = 'assistant_manager', updated_at = now()
  from public.memberships m
 where m.org_id = l.org_id and m.user_id = l.invitee_id
   and m.role = 'assistant_manager' and l.role = 'manager'
   and exists (select 1 from public.memberships x
                where x.org_id = m.org_id and x.role = 'manager'
                  and x.user_id <> m.user_id);

commit;
