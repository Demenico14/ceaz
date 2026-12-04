-- Moving to a new Supabase project: run in the NEW project's SQL editor after
-- copying the files (scripts/copy-supabase-storage.mjs).
--
-- Uploaded photos, PDFs and videos are saved as full addresses on the OLD
-- project (https://<old-ref>.supabase.co/storage/...), inside news, events,
-- leaders, partners, settings and others. This swaps the host in every text
-- and JSON column of the public schema.
--
-- Fill in both refs first (the part before .supabase.co).

-- Skip triggers (audit log, updated_at) for this one-off fix.
set session_replication_role = replica;

do $$
declare
  old_host text := 'fmkqhmbqqskuoxjcdmex.supabase.co';
  new_host text := 'NEW_PROJECT_REF.supabase.co';
  col record;
  n bigint;
begin
  if new_host like 'NEW_PROJECT_REF%' then
    raise exception 'Set new_host to the new project''s address first';
  end if;

  for col in
    select c.table_name, c.column_name, c.data_type, c.udt_name
    from information_schema.columns c
    join information_schema.tables t
      on t.table_schema = c.table_schema and t.table_name = c.table_name
    where c.table_schema = 'public'
      and t.table_type = 'BASE TABLE'
      and (c.data_type in ('text', 'character varying', 'jsonb', 'json')
           or (c.data_type = 'ARRAY' and c.udt_name = '_text'))
  loop
    if col.data_type in ('jsonb', 'json') then
      execute format(
        'update public.%I set %I = replace(%I::text, $1, $2)::%s where %I::text like $3',
        col.table_name, col.column_name, col.column_name, col.data_type, col.column_name)
        using old_host, new_host, '%' || old_host || '%';
    elsif col.data_type = 'ARRAY' then
      execute format(
        'update public.%I set %I = replace(%I::text, $1, $2)::text[] where %I::text like $3',
        col.table_name, col.column_name, col.column_name, col.column_name)
        using old_host, new_host, '%' || old_host || '%';
    else
      execute format(
        'update public.%I set %I = replace(%I, $1, $2) where %I like $3',
        col.table_name, col.column_name, col.column_name, col.column_name)
        using old_host, new_host, '%' || old_host || '%';
    end if;
    get diagnostics n = row_count;
    if n > 0 then
      raise notice '%.%: % rows', col.table_name, col.column_name, n;
    end if;
  end loop;
end $$;

reset session_replication_role;
