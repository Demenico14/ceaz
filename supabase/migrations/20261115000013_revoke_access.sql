-- Revoke and restore dashboard access without deleting the account. A
-- revoked person keeps their history (audit log, "edited by") but has no
-- staff rights at all: the role checks below refuse them, so it takes effect
-- on their next request.
alter table public.profiles add column if not exists revoked boolean not null default false;

create or replace function private.is_staff() returns boolean
  language sql stable security definer set search_path = ''
  as $$
    select coalesce((select auth.jwt() ->> 'aal'), '') = 'aal2'
      and exists (select 1 from public.profiles where id = (select auth.uid()) and not revoked)
  $$;

create or replace function private.is_admin() returns boolean
  language sql stable security definer set search_path = ''
  as $$
    select coalesce((select auth.jwt() ->> 'aal'), '') = 'aal2'
      and exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin' and not revoked)
  $$;

-- Never leave the dashboard without an admin who can get in.
create or replace function private.keep_an_admin() returns trigger
  language plpgsql security definer set search_path = ''
  as $$
  begin
    if not exists (select 1 from public.profiles where role = 'admin' and not revoked) then
      raise exception 'There must always be at least one admin with access.' using errcode = 'P0001';
    end if;
    return null;
  end;
  $$;
revoke execute on function private.keep_an_admin() from public, anon, authenticated;
create constraint trigger keep_an_admin after update or delete on public.profiles
  deferrable initially deferred for each row execute function private.keep_an_admin();

-- Name access changes in the audit log ("revoked access for", "restored access for").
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
        if k not in ('updated_at', 'updated_by') and (r -> k) is distinct from (o -> k) then
          diff := diff || jsonb_build_object(k, case
            when k in ('status', 'role', 'revoked', 'category', 'type', 'date', 'is_sample', 'is_current_main_agreement', 'is_draft', 'last_updated', 'effective_from', 'effective_to')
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
