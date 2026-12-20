-- Tiny one-time fix (ورژن 2.1): people accepted before memberships.invited_by
-- existed could miss the backfill because it joined public.user_emails,
-- which may have no row for them. Join auth.users instead so the program
-- manager's own invitees (e.g. the organization manager he invited) get
-- invited_by set and can be viewed / removed / blocked by him.
-- Idempotent: safe to run more than once.
update public.memberships m
set invited_by = i.invited_by
from public.invitations i
join auth.users ue
  on lower(ue.email::text) = lower(i.email::text)
where i.org_id = m.org_id
  and ue.id = m.user_id
  and i.status = 'accepted'
  and i.invited_by is not null
  and m.invited_by is null;

-- The organization manager was invited by the program manager (only he
-- invites a manager), even if the accepted invitation row is gone.
update public.memberships m
set invited_by = o.created_by
from public.organizations o
where o.id = m.org_id
  and m.role = 'manager'
  and m.invited_by is null
  and o.created_by is not null
  and m.user_id <> o.created_by;
