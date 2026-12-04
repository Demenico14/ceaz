-- Moving to a new Supabase project: run in the NEW project's SQL editor after
-- restoring the dump. `supabase db dump` skips Supabase's own auth and storage
-- schemas, so the two triggers on auth.users and the storage policies the
-- migrations created are not in it. This puts back their latest versions.
-- Safe to run twice.

-- Give every invited person a profile (see migrations 0001, 0019).
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

drop trigger if exists on_auth_user_invited on auth.users;
create trigger on_auth_user_invited after update of invited_at on auth.users
  for each row execute function private.handle_new_user();

-- Who may upload, list, replace and delete files (latest: migration 0023).
drop policy if exists "Staff upload files" on storage.objects;
create policy "Staff upload files" on storage.objects for insert to authenticated
  with check (bucket_id in ('documents', 'images', 'videos') and (select private.is_staff()));

drop policy if exists "Staff list files" on storage.objects;
create policy "Staff list files" on storage.objects for select to authenticated
  using (bucket_id in ('documents', 'images', 'videos') and (select private.is_staff()));

drop policy if exists "Staff replace files" on storage.objects;
drop policy if exists "Admins replace files" on storage.objects;
create policy "Admins replace files" on storage.objects for update to authenticated
  using (bucket_id in ('documents', 'images', 'videos') and (select private.is_admin()))
  with check (bucket_id in ('documents', 'images', 'videos') and (select private.is_admin()));

drop policy if exists "Admins delete files" on storage.objects;
create policy "Admins delete files" on storage.objects for delete to authenticated
  using (bucket_id in ('documents', 'images', 'videos') and (select private.is_admin()));

-- The three buckets, in case the data restore did not bring them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('documents', 'documents', true, 26214400, array['application/pdf']),
  ('images', 'images', true, 8388608, array['image/jpeg', 'image/png', 'image/webp']),
  ('videos', 'videos', true, 52428800, array['video/mp4'])
on conflict (id) do nothing;
