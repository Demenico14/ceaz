-- Fix (applied to the live project): the audit trigger wrote the word
-- "changed" as invalid JSON, so any edit to a text field failed. Migration
-- 20261115000004 in this repo now has the corrected line; this re-creates the
-- function on projects that ran the original.
create or replace function private.write_audit() returns trigger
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
