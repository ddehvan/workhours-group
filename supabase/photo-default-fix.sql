begin;
alter table public.memberships
add column if not exists
photo_policy text not null
default 'required';
alter table public.memberships
alter column photo_policy
set default 'required';
update public.memberships
set photo_policy='required'
where photo_policy is null
or photo_policy='optional';
insert into storage.buckets
(id,name,public)
values
('clock-photos','clock-photos',false)
on conflict (id) do nothing;
drop policy if exists
clock_photos_write
on storage.objects;
create policy
clock_photos_write
on storage.objects
for insert
to authenticated
with check (
bucket_id='clock-photos'
and (storage.foldername(name))[2]
=auth.uid()::text);
drop policy if exists
clock_photos_update_own
on storage.objects;
create policy
clock_photos_update_own
on storage.objects
for update
to authenticated
using (
bucket_id='clock-photos'
and (storage.foldername(name))[2]
=auth.uid()::text)
with check (
bucket_id='clock-photos'
and (storage.foldername(name))[2]
=auth.uid()::text);
notify pgrst, 'reload schema';
commit;
