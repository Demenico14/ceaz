-- Security audit, 15 November 2026.
-- 1. Visitors (anon) never write to the database directly: the website's forms
--    are stored by the server with the service key. Row Level Security already
--    refused these writes; removing the grants makes that true twice over.
do $$
declare t text;
begin
  for t in select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
           where n.nspname = 'public' and c.relkind in ('r', 'v') loop
    execute format('revoke insert, update, delete, truncate on public.%I from anon', t);
  end loop;
end $$;
alter default privileges in schema public revoke insert, update, delete, truncate on tables from anon;

-- 2. The audit log is written only by the database's own trigger, never by a request.
revoke insert, update, delete, truncate on public.audit_log from anon, authenticated;

-- 3. Replacing an uploaded file in place (same address) would change a live PDF
--    or photo without anyone publishing anything: admins only. New uploads
--    always get a fresh address, so editors never need this.
drop policy if exists "Staff replace files" on storage.objects;
create policy "Admins replace files" on storage.objects for update to authenticated
  using (bucket_id in ('documents', 'images') and (select private.is_admin()))
  with check (bucket_id in ('documents', 'images') and (select private.is_admin()));
