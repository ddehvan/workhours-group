-- Default allowed branch radius: 50 metres for new branches.
-- Existing branch rows and their saved radii are not changed.
alter table public.branches
  alter column radius_m set default 50;
