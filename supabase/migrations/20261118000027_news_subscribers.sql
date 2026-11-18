-- News emails: the people who ticked "Send me CEAZ news and wage alerts" on
-- the membership application or the contact form, a private unsubscribe
-- token for each, and a record of which stories have been emailed (once
-- each). Staff read the list; only the server (service key) writes to it.

create table public.news_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  name text not null default '',
  -- Where they opted in: 'membership' or 'contact'.
  source text not null check (source in ('membership', 'contact')),
  -- A long random secret for the unsubscribe link in every email.
  token text not null unique default encode(extensions.gen_random_bytes(24), 'hex'),
  subscribed_at timestamptz not null default now(),
  unsubscribed_at timestamptz,
  constraint news_subscribers_email_length check (char_length(email) <= 254)
);
create unique index news_subscribers_email on public.news_subscribers (lower(email));
create index news_subscribers_active on public.news_subscribers (subscribed_at) where unsubscribed_at is null;

alter table public.news_subscribers enable row level security;
create policy "Staff read subscribers" on public.news_subscribers
  for select to authenticated using ((select private.is_staff()));
-- No insert, update or delete policies: the website's server adds people
-- (from the forms) and removes them (from the unsubscribe link).

-- Opting in on a form adds (or re-adds) the person. Runs as the table owner,
-- so it works from the service-key inserts the forms already make.
create or replace function private.subscribe_from_form() returns trigger
  language plpgsql security definer set search_path = ''
  as $$
  declare
    r jsonb := to_jsonb(new);
    addr text := lower(trim(coalesce(r ->> 'email', '')));
    who text := coalesce(r ->> 'contact_name', r ->> 'name', '');
    src text := case when tg_table_name = 'membership_applications' then 'membership' else 'contact' end;
  begin
    if not coalesce((r ->> 'consent_updates')::boolean, false) or addr = '' then
      return new;
    end if;
    insert into public.news_subscribers (email, name, source)
    values (addr, who, src)
    on conflict (lower(email)) do update
      set unsubscribed_at = null,
          subscribed_at = case when public.news_subscribers.unsubscribed_at is null then public.news_subscribers.subscribed_at else now() end,
          name = case when excluded.name <> '' then excluded.name else public.news_subscribers.name end;
    return new;
  end;
  $$;
revoke execute on function private.subscribe_from_form() from public, anon, authenticated;

create trigger subscribe_from_form after insert on public.membership_applications
  for each row execute function private.subscribe_from_form();
create trigger subscribe_from_form after insert on public.contact_messages
  for each row execute function private.subscribe_from_form();

-- Everyone who already opted in.
insert into public.news_subscribers (email, name, source)
select distinct on (lower(trim(email))) lower(trim(email)), contact_name, 'membership'
from public.membership_applications
where consent_updates and trim(email) <> ''
order by lower(trim(email)), created_at desc
on conflict do nothing;
insert into public.news_subscribers (email, name, source)
select distinct on (lower(trim(email))) lower(trim(email)), name, 'contact'
from public.contact_messages
where consent_updates and trim(email) <> ''
order by lower(trim(email)), created_at desc
on conflict do nothing;

-- Each story is emailed once. The server claims it (sets emailed_at) before
-- sending, so two admins pressing Send at once can't send it twice.
alter table public.news add column if not exists emailed_at timestamptz;
alter table public.news add column if not exists emailed_by uuid references auth.users (id) on delete set null;
alter table public.news add column if not exists emailed_count integer;

-- Audit log: the "emailed to subscribers" bookkeeping isn't an edit (the send is
-- logged on its own by the server).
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
      act := 'changed role to ' || case r ->> 'role' when 'superadmin' then 'super admin' else r ->> 'role' end || ' for';
    else act := 'edited';
    end if;

    if tg_op = 'UPDATE' then
      for k in select jsonb_object_keys(r) loop
        if k not in ('updated_at', 'updated_by', 'review_requested_at', 'review_requested_by', 'onboarded_at', 'must_change_password', 'emailed_at', 'emailed_by', 'emailed_count') and (r -> k) is distinct from (o -> k) then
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
