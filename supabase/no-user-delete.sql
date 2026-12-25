-- No whole-user deletion. Removing a person removes only their
-- membership in one organization; their account and other
-- organizations remain. Blocked users stay signed in and see no
-- organization (handled in the app).
begin;
drop function if exists public.delete_my_invitee(uuid);
drop function if exists public.delete_my_invitee_link(uuid);
drop function if exists public.delete_descendant_user(uuid);
drop function if exists public.delete_user_account(uuid);
notify pgrst, 'reload schema';
commit;
