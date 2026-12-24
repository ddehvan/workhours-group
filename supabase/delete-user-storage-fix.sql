begin;
create or replace function public.delete_user_account(p_user uuid)
returns void language plpgsql security definer set search_path=public as $$
begin
  perform set_config('app.delete_user','1',true);
  perform set_config('app.delete_to_draft','on',true);
  perform set_config('storage.allow_delete_query','true',true);
  delete from storage.objects where owner=p_user or (bucket_id='clock-photos' and name like p_user::text||'/%');
  update public.invitations set status='draft' where invited_by=p_user and status='pending';
  delete from public.records where user_id=p_user;
  delete from auth.users where id=p_user;
  delete from public.profiles where id=p_user;
end $$;
revoke all on function public.delete_user_account(uuid) from public;
create or replace function public.delete_my_invitee_link(p_link uuid)
returns void language plpgsql security definer set search_path=public as $$
declare l public.invitee_links%rowtype;
begin
  select * into l from public.invitee_links where id=p_link and inviter_id=auth.uid();
  if not found then raise exception 'Not found'; end if;
  if l.invitee_id=auth.uid() then raise exception 'Not allowed'; end if;
  if exists(select 1 from public.profiles p where p.id=l.invitee_id and p.platform_owner) then raise exception 'Not allowed'; end if;
  if l.invitee_id is null then
    delete from public.invitations where invited_by=auth.uid() and org_id=l.org_id and lower(email::text)=lower(l.email) and status='pending';
    delete from public.invitee_links where id=l.id; return;
  end if;
  delete from public.invitee_links where inviter_id=auth.uid() and invitee_id=l.invitee_id;
  perform public.delete_user_account(l.invitee_id);
end $$;
grant execute on function public.delete_my_invitee_link(uuid) to authenticated;
create or replace function public.delete_descendant_user(p_membership uuid)
returns void language plpgsql security definer set search_path=public as $$
declare m public.memberships%rowtype; v_email text;
begin
  if not public.can_manage_descendant(p_membership) then raise exception 'Not allowed'; end if;
  select * into m from public.memberships where id=p_membership;
  select lower(email) into v_email from auth.users where id=m.user_id;
  delete from public.invitations where org_id=m.org_id and lower(email::text)=v_email;
  delete from public.invitee_links where org_id=m.org_id and (invitee_id=m.user_id or lower(email)=v_email);
  perform public.delete_user_account(m.user_id);
end $$;
grant execute on function public.delete_descendant_user(uuid) to authenticated;
-- Version 4.57: whole-account member deletion is removed everywhere.
drop function if exists public.delete_descendant_user(uuid);
drop function if exists public.delete_my_invitee_link(uuid);
commit;
