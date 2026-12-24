begin;
create or replace function public.guard_pay_items()
returns trigger language plpgsql security definer set search_path=public as $$
declare target_id uuid; row_org uuid; row_user uuid; row_date date; old_date date;
begin
  if auth.uid() is null or coalesce(current_setting('app.delete_user',true),'')='1' then return coalesce(new,old); end if;
  if tg_op='DELETE' then
    row_org:=old.org_id; row_user:=old.user_id; row_date:=old.record_date; old_date:=old.record_date;
    if old.type not in ('deduction','addition') then return old; end if;
  else
    row_org:=new.org_id; row_user:=new.user_id; row_date:=new.record_date;
    if tg_op='UPDATE' then old_date:=old.record_date; end if;
    if new.type not in ('deduction','addition') and not (tg_op='UPDATE' and old.type in ('deduction','addition')) then return new; end if;
  end if;
  if row_org is null then return coalesce(new,old); end if;
  select id into target_id from public.memberships where org_id=row_org and user_id=row_user and active;
  if target_id is null or not public.can_manage_pay_items(target_id) or public.pay_item_closed(row_org,row_date) or (old_date is not null and public.pay_item_closed(row_org,old_date)) then
    raise exception 'not_allowed' using errcode='42501';
  end if;
  return coalesce(new,old);
end $$;
drop trigger if exists records_guard_pay_items on public.records;
create trigger records_guard_pay_items before insert or update or delete on public.records for each row execute function public.guard_pay_items();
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
notify pgrst,'reload schema';
commit;
