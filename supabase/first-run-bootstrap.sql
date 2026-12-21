-- ورژن 2.48: first-run bootstrap (Davoud Dec 20 2026:
-- «اگر اصلا کاربری نباشد و برنامه خام باشد برای اولین بار فرم
-- رجیستر باز شود و کاربری که ثبت نام میکند مدیر برنامه باشد»).
-- Run once in Supabase SQL Editor. Idempotent; safe on the live
-- project (users already exist there, so nothing is promoted and
-- public registration stays closed / invite-only).
--
-- Detection: app_needs_bootstrap() is true only when there is no
-- auth user AND no profile at all. The app then opens the
-- registration form on first open; otherwise sign-in only.
-- Atomic claim: a trigger on auth.users, serialized with an
-- advisory lock, makes the very first registered user the
-- program manager (profiles.platform_owner) in the same
-- transaction as the signup, so two simultaneous first signups
-- cannot both win. A partial unique index also allows at most
-- one program manager ever. claim_first_program_manager() is a
-- fallback for a sole user created before this file was run.
-- Guard: anon/authenticated can never set platform_owner
-- themselves through the API.

create or replace function public.app_needs_bootstrap()
returns boolean
language sql stable security definer set search_path = public, auth as $$
  select not exists (select 1 from auth.users)
     and not exists (select 1 from public.profiles)
$$;
revoke all on function public.app_needs_bootstrap() from public;
grant execute on function public.app_needs_bootstrap() to anon, authenticated;

create unique index if not exists profiles_one_platform_owner
  on public.profiles ((true)) where platform_owner;

create or replace function public.guard_platform_owner()
returns trigger
language plpgsql set search_path = public as $$
begin
  if current_user in ('anon', 'authenticated') then
    if tg_op = 'INSERT' and new.platform_owner then
      raise exception 'platform_owner is managed by the server';
    end if;
    if tg_op = 'UPDATE' and new.platform_owner is distinct from old.platform_owner then
      raise exception 'platform_owner is managed by the server';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists guard_platform_owner on public.profiles;
create trigger guard_platform_owner
  before insert or update on public.profiles
  for each row execute function public.guard_platform_owner();

create or replace function public.bootstrap_first_user()
returns trigger
language plpgsql security definer set search_path = public, auth as $$
begin
  perform pg_advisory_xact_lock(hashtext('workhours-group-first-user'));
  if not exists (select 1 from public.profiles)
     and not exists (select 1 from auth.users where id <> new.id) then
    insert into public.profiles (id, platform_owner)
    values (new.id, true)
    on conflict (id) do update set platform_owner = true;
  end if;
  return new;
end $$;
drop trigger if exists bootstrap_first_user on auth.users;
create trigger bootstrap_first_user
  after insert on auth.users
  for each row execute function public.bootstrap_first_user();

create or replace function public.claim_first_program_manager()
returns boolean
language plpgsql security definer set search_path = public, auth as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then return false; end if;
  perform pg_advisory_xact_lock(hashtext('workhours-group-first-user'));
  if exists (select 1 from public.profiles
             where id = v_uid and platform_owner) then
    return true;
  end if;
  if exists (select 1 from public.profiles where platform_owner)
     or exists (select 1 from public.profiles where id <> v_uid)
     or exists (select 1 from auth.users where id <> v_uid) then
    return false;
  end if;
  insert into public.profiles (id, platform_owner)
  values (v_uid, true)
  on conflict (id) do update set platform_owner = true;
  return true;
end $$;
revoke all on function public.claim_first_program_manager() from public;
grant execute on function public.claim_first_program_manager() to authenticated;
