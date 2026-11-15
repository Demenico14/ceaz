-- Audit log: every change to content, applications and people, written by
-- database triggers (so nothing can skip it). Read by admins only; nobody can
-- edit or delete entries through the API.
create table public.audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor uuid references auth.users (id) on delete set null,
  actor_name text not null default '',
  action text not null,
  table_name text not null,
  row_id text,
  label text not null default '',
  changes jsonb not null default '{}'
);
create index audit_log_at on public.audit_log (at desc);
create index audit_log_table on public.audit_log (table_name, at desc);
create index audit_log_actor on public.audit_log (actor, at desc);

alter table public.audit_log enable row level security;
create policy "Admins read the audit log" on public.audit_log
  for select to authenticated using ((select private.is_admin()));

create function private.write_audit() returns trigger
  language plpgsql security definer set search_path = ''
  as $$
  declare
    r jsonb := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
    o jsonb := case when tg_op = 'INSERT' then '{}'::jsonb else to_jsonb(old) end;
    who uuid := (select auth.uid());
    act text;
    diff jsonb := '{}'::jsonb;
    k text;
  begin
    -- Name the change in words.
    if tg_op = 'INSERT' then act := 'created';
    elsif tg_op = 'DELETE' then act := 'deleted';
    elsif (o ->> 'status') is distinct from (r ->> 'status') then
      act := case r ->> 'status'
        when 'published' then 'published'
        when 'current' then 'made current'
        when 'superseded' then 'archived'
        when 'draft' then 'moved to draft'
        else 'marked ' || (r ->> 'status') end;
    elsif tg_table_name = 'profiles' and (o ->> 'role') is distinct from (r ->> 'role') then
      act := 'changed role to ' || (r ->> 'role');
    else act := 'edited';
    end if;

    -- Which fields changed (names only for long text, so personal data and bodies aren't copied).
    if tg_op = 'UPDATE' then
      for k in select jsonb_object_keys(r) loop
        if k not in ('updated_at', 'updated_by') and (r -> k) is distinct from (o -> k) then
          diff := diff || jsonb_build_object(k, case
            when k in ('status', 'role', 'category', 'type', 'date', 'is_sample', 'is_current_main_agreement', 'is_draft', 'last_updated', 'effective_from', 'effective_to')
              then jsonb_build_object('from', o -> k, 'to', r -> k)
            else to_jsonb('changed'::text) end);
        end if;
      end loop;
      if diff = '{}'::jsonb then return null; end if;
    end if;

    insert into public.audit_log (actor, actor_name, action, table_name, row_id, label, changes)
    values (
      who,
      coalesce((select p.full_name from public.profiles p where p.id = who), case when who is null then 'Website' else '' end),
      act,
      tg_table_name,
      coalesce(r ->> 'id', r ->> 'slug', r ->> 'key'),
      coalesce(r ->> 'title', r ->> 'name', r ->> 'organisation_name', r ->> 'question', r ->> 'full_name', r ->> 'key', ''),
      diff
    );
    return null;
  end;
  $$;
revoke execute on function private.write_audit() from public, anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['news', 'events', 'documents', 'wage_schedules', 'faq_groups', 'faq_items', 'leaders', 'settings', 'legal_pages', 'membership_applications', 'profiles']
  loop
    execute format('create trigger audit after insert or update or delete on public.%I for each row execute function private.write_audit()', t);
  end loop;
end $$;
