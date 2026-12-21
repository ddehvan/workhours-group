begin;
delete from storage.objects
where bucket_id = 'clock-photos';
truncate table
public.audit_log,
public.transfers,
public.closed_months,
public.records,
public.rates,
public.invitations,
public.invitee_links,
public.organization_roles,
public.membership_branches,
public.memberships,
public.branches,
public.organizations,
public.user_settings,
public.user_emails,
public.profiles
restart identity cascade;
delete from auth.users;
select
(select count(*) from auth.users)
as auth_users,
(select count(*) from public.profiles)
as profiles,
(select count(*)
from public.organizations)
as organizations,
(select count(*)
from public.invitations)
as invitations,
(select count(*) from public.records)
as records,
(select count(*)
from storage.objects
where bucket_id = 'clock-photos')
as clock_photos;
commit;
