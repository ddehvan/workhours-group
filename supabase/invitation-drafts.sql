begin;
alter table
public.invitations
add column if not exists
invitee_name text
not null default '';
alter table
public.invitations
add column if not exists
language text
not null default '';
alter table
public.invitations
drop constraint if exists
invitations_status_check;
alter table
public.invitations
add constraint
invitations_status_check
check (
status in (
'draft',
'pending',
'accepted',
'cancelled',
'expired'));
create or replace function
public.invitation_link_sync()
returns trigger
as $$
declare
v_org text;
begin
select name into v_org
from public.organizations
where id = new.org_id;
if new.invited_by
is not null
and coalesce(
new.invited_by_email,
'') = '' then
select lower(email)
into new.invited_by_email
from auth.users
where id = new.invited_by;
new.invited_by_email :=
coalesce(
new.invited_by_email,
'');
end if;
if new.status = 'draft'
or new.status = 'cancelled'
then
return new;
end if;
perform
public.sync_invitee_link_org(
new.invited_by,
null,
new.email::text,
coalesce(
new.invitee_name,
''),
new.role,
v_org,
new.status,
new.id,
new.org_id);
return new;
end;
$$
language plpgsql
security definer
set search_path = public;
drop trigger if exists
invitation_link_sync
on public.invitations;
create trigger
invitation_link_sync
before insert
or update of
email,
role,
status,
invited_by,
org_id,
invitee_name,
language
on public.invitations
for each row
execute function
public.invitation_link_sync();
commit;
