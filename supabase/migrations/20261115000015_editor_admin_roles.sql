-- Editors and admins, made distinct and enforced by the database:
--   Editors write. They create and edit DRAFT news, events and CBA library
--   entries, and ask an admin to publish them. They can't publish, unpublish,
--   or change anything that is already live, legal pages or the President's
--   quote.
--   Admins publish. Everything editors can do, plus publishing, changing live
--   entries, legal pages, the quote, deleting, wages going live, people and
--   the audit log.

-- "Ask to publish": an editor's request, cleared when the entry is published.
alter table public.news add column if not exists review_requested_at timestamptz;
alter table public.news add column if not exists review_requested_by uuid references auth.users (id) on delete set null;
alter table public.events add column if not exists review_requested_at timestamptz;
alter table public.events add column if not exists review_requested_by uuid references auth.users (id) on delete set null;
alter table public.documents add column if not exists review_requested_at timestamptz;
alter table public.documents add column if not exists review_requested_by uuid references auth.users (id) on delete set null;

create or replace function private.clear_review_on_publish() returns trigger
  language plpgsql set search_path = ''
  as $$
  begin
    if new.status = 'published' then
      new.review_requested_at := null;
      new.review_requested_by := null;
    end if;
    return new;
  end;
  $$;
revoke execute on function private.clear_review_on_publish() from public, anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['news', 'events', 'documents'] loop
    execute format('create trigger clear_review before insert or update on public.%I for each row execute function private.clear_review_on_publish()', t);
    execute format('drop policy if exists "Staff create" on public.%I', t);
    execute format('drop policy if exists "Staff edit" on public.%I', t);
    execute format($p$create policy "Editors create drafts, admins anything" on public.%I for insert to authenticated
      with check ((select private.is_admin()) or ((select private.is_staff()) and status = 'draft'))$p$, t);
    execute format($p$create policy "Editors edit drafts, admins anything" on public.%I for update to authenticated
      using ((select private.is_admin()) or ((select private.is_staff()) and status = 'draft'))
      with check ((select private.is_admin()) or ((select private.is_staff()) and status = 'draft'))$p$, t);
  end loop;

  -- Legal pages and site settings (the President's quote): admins only.
  foreach t in array array['legal_pages', 'settings'] loop
    execute format('drop policy if exists "Staff create" on public.%I', t);
    execute format('drop policy if exists "Staff edit" on public.%I', t);
    execute format('create policy "Admins create" on public.%I for insert to authenticated with check ((select private.is_admin()))', t);
    execute format('create policy "Admins edit" on public.%I for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()))', t);
  end loop;
end $$;

-- Audit log: name an editor's publish request ("asked to publish").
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
    if tg_op = 'INSERT' then act := 'created';
    elsif tg_op = 'DELETE' then act := 'deleted';
    elsif tg_table_name = 'profiles' and (o ->> 'revoked') is distinct from (r ->> 'revoked') then
      act := case when (r ->> 'revoked')::boolean then 'revoked access for' else 'restored access for' end;
    elsif (o ->> 'review_requested_at') is null and (r ->> 'review_requested_at') is not null then
      act := 'asked to publish';
    elsif (o ->> 'status') is distinct from (r ->> 'status') then
      act := case r ->> 'status'
        when 'published' then 'published'
        when 'current' then 'made current'
        when 'superseded' then 'archived'
        when 'draft' then 'moved to draft'
        else 'marked ' || (r ->> 'status') end;
    elsif tg_table_name = 'profiles' and (o ->> 'role') is distinct from (r ->> 'role') then
      act := 'changed role to ' || (r ->> 'role') || ' for';
    else act := 'edited';
    end if;

    if tg_op = 'UPDATE' then
      for k in select jsonb_object_keys(r) loop
        if k not in ('updated_at', 'updated_by', 'review_requested_at', 'review_requested_by') and (r -> k) is distinct from (o -> k) then
          diff := diff || jsonb_build_object(k, case
            when k in ('status', 'role', 'revoked', 'category', 'type', 'date', 'is_sample', 'is_current_main_agreement', 'is_draft', 'last_updated', 'effective_from', 'effective_to')
              then jsonb_build_object('from', o -> k, 'to', r -> k)
            else to_jsonb('changed'::text) end);
        end if;
      end loop;
      if diff = '{}'::jsonb and act = 'edited' then return null; end if;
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
