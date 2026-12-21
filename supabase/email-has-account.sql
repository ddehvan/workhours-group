-- ورژن 2.38: «ارسال ایمیل» tick in the invitation form.
-- Member email -> tick enabled, unchecked by default; new email ->
-- tick checked and disabled. The form asks this function (debounced)
-- whether the typed email already has an account. Only the platform
-- owner or an organization manager may ask. Run once in Supabase
-- SQL Editor; idempotent.
begin;
create or replace function public.email_has_account(p_email text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    when public.is_owner()
      or exists (select 1 from public.memberships m
                 where m.user_id = auth.uid() and m.role = 'manager')
    then
      exists (select 1 from auth.users u where lower(u.email) = lower(p_email))
      or exists (select 1 from public.user_emails e where lower(e.email) = lower(p_email))
      or exists (
        select 1
        from public.memberships m
        join public.user_emails e on e.user_id = m.user_id
        where lower(e.email) = lower(p_email)
      )
    else false
  end;
$$;
revoke all on function public.email_has_account(text) from public;
grant execute on function public.email_has_account(text) to authenticated;
commit;
