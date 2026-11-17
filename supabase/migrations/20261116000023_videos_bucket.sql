-- Short video clips inside news stories: a public "videos" bucket for MP4s
-- up to 50 MB. Same rules as the other buckets: staff upload and list,
-- admins replace and delete.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('videos', 'videos', true, 52428800, array['video/mp4'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Staff upload files" on storage.objects;
create policy "Staff upload files" on storage.objects for insert to authenticated
  with check (bucket_id in ('documents', 'images', 'videos') and (select private.is_staff()));

drop policy if exists "Staff list files" on storage.objects;
create policy "Staff list files" on storage.objects for select to authenticated
  using (bucket_id in ('documents', 'images', 'videos') and (select private.is_staff()));

drop policy if exists "Admins replace files" on storage.objects;
create policy "Admins replace files" on storage.objects for update to authenticated
  using (bucket_id in ('documents', 'images', 'videos') and (select private.is_admin()))
  with check (bucket_id in ('documents', 'images', 'videos') and (select private.is_admin()));

drop policy if exists "Admins delete files" on storage.objects;
create policy "Admins delete files" on storage.objects for delete to authenticated
  using (bucket_id in ('documents', 'images', 'videos') and (select private.is_admin()));
