-- Media page: staff can list the uploaded PDFs and photos (they could already
-- upload them; the files themselves are public by address). Deleting stays
-- admin-only.
create policy "Staff list files" on storage.objects for select to authenticated
  using (bucket_id in ('documents', 'images') and (select private.is_staff()));
