-- Work Hours Group ورژن 2.7 — user profile fields.
-- Run ONCE in Supabase SQL Editor. Safe to run again (idempotent).
-- Adds first name, last name, phone and gender to profiles.
-- Existing display_name values are split into first/last name.

alter table public.profiles add column if not exists first_name text not null default '';
alter table public.profiles add column if not exists last_name  text not null default '';
alter table public.profiles add column if not exists phone      text not null default '';
alter table public.profiles add column if not exists gender     text not null default '';

-- Gender is one of: female, male, prefer_not_to_say (empty = not set yet).
do $$ begin
  alter table public.profiles add constraint profiles_gender_check
    check (gender in ('', 'female', 'male', 'prefer_not_to_say'));
exception when duplicate_object then null;
end $$;

-- Backfill first/last from the old single display name.
update public.profiles
set first_name = split_part(trim(display_name), ' ', 1),
    last_name  = trim(substr(trim(display_name),
                       length(split_part(trim(display_name), ' ', 1)) + 1))
where first_name = '' and trim(display_name) <> '';
