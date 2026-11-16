-- First-time tour: remember, per person, that they have seen it.
alter table public.profiles add column if not exists onboarded_at timestamptz;

-- Staff can mark (or clear, to see the tour again) only their own tour state;
-- nothing else on their profile. Not written to the audit log.
create or replace function public.set_onboarded(done boolean) returns void
  language sql security definer set search_path = ''
  as $$
    update public.profiles set onboarded_at = case when done then now() else null end
    where id = (select auth.uid()) and not revoked;
  $$;
revoke execute on function public.set_onboarded(boolean) from public, anon;
grant execute on function public.set_onboarded(boolean) to authenticated;

-- Audit log: the tour mark is not a change worth logging.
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
        if k not in ('updated_at', 'updated_by', 'review_requested_at', 'review_requested_by', 'onboarded_at') and (r -> k) is distinct from (o -> k) then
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
