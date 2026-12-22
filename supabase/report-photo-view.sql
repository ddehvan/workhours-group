begin;
insert into storage.buckets
(id,name,public)
values
('clock-photos','clock-photos',false)
on conflict (id) do nothing;
drop policy if exists
clock_photos_read
on storage.objects;
create policy
clock_photos_read
on storage.objects
for select
to authenticated
using (
bucket_id='clock-photos'
and (
(storage.foldername(name))[2]
=auth.uid()::text
or public.can_see_user(
((storage.foldername(name))[1])::uuid,
((storage.foldername(name))[2])::uuid
)
)
);
notify pgrst, 'reload schema';
commit;
