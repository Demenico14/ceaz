-- Event registration on the website.
--
-- 1. Each event chooses how people register (registration_mode):
--      'form'  - CEAZ's own form on the event page (this migration's table)
--      'link'  - an outside page, e.g. a partner's form (registration_url)
--      'email' - an email to the office (the old behaviour; the default)
--      'none'  - no registration needed
--    plus an optional limit on places (capacity) and a last day to register
--    (registration_closes, inclusive, Harare time).
--
-- 2. event_registrations holds who registered. Personal data: only signed-in
--    staff can read it; admins can delete it. The website never writes the
--    table directly: it calls register_for_event() with the server-only service
--    role key, after the form's spam and rate-limit checks.
--
-- 3. register_for_event() checks the event is published, open and not full,
--    and inserts in one transaction with the event row locked, so two people
--    can't take the last place at once.
--
-- Safe to run before or after the matching website code is deployed.

alter table public.events
  add column if not exists registration_mode text not null default 'email',
  add column if not exists capacity int,
  add column if not exists registration_closes date;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'events_registration_mode_check') then
    alter table public.events add constraint events_registration_mode_check
      check (registration_mode in ('form', 'link', 'email', 'none'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'events_capacity_check') then
    alter table public.events add constraint events_capacity_check check (capacity is null or capacity between 1 and 5000);
  end if;
end $$;

-- Events that already had a registration link keep using it.
update public.events set registration_mode = 'link'
where registration_url is not null and registration_mode = 'email';

create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  reference text not null unique,
  name text not null check (char_length(name) between 2 and 120),
  organisation text not null check (char_length(organisation) between 2 and 160),
  job_title text check (job_title is null or char_length(job_title) <= 120),
  email text not null check (char_length(email) between 3 and 200),
  phone text not null check (char_length(phone) between 6 and 20),
  attendees int not null default 1 check (attendees between 1 and 10),
  member text not null default 'unsure' check (member in ('yes', 'no', 'unsure')),
  needs text check (needs is null or char_length(needs) <= 500),
  consent_updates boolean not null default false,
  status text not null default 'registered' check (status in ('registered', 'attended', 'cancelled')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);
-- One registration per email address per event.
create unique index if not exists event_registrations_one_per_email on public.event_registrations (event_id, lower(email));
create index if not exists event_registrations_event on public.event_registrations (event_id, created_at);
create index if not exists event_registrations_created on public.event_registrations (created_at desc);

drop trigger if exists touch on public.event_registrations;
create trigger touch before update on public.event_registrations
  for each row execute function public.touch_row();
drop trigger if exists audit on public.event_registrations;
create trigger audit after insert or update or delete on public.event_registrations
  for each row execute function private.write_audit();

alter table public.event_registrations enable row level security;
revoke all on public.event_registrations from anon;
drop policy if exists "Staff read registrations" on public.event_registrations;
create policy "Staff read registrations" on public.event_registrations
  for select to authenticated using ((select private.is_staff()));
drop policy if exists "Staff update registrations" on public.event_registrations;
create policy "Staff update registrations" on public.event_registrations
  for update to authenticated using ((select private.is_staff())) with check ((select private.is_staff()));
drop policy if exists "Admins delete registrations" on public.event_registrations;
create policy "Admins delete registrations" on public.event_registrations
  for delete to authenticated using ((select private.is_admin()));

-- Places taken (people, not forms) for one event, excluding cancellations.
create or replace function public.event_places_taken(p_event uuid)
returns int
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(sum(attendees), 0)::int
  from public.event_registrations
  where event_id = p_event and status <> 'cancelled'
$$;

/*
 * Registers someone for an event. Returns a json object:
 *   { ok: true, id, reference, places_left }  or  { ok: false, reason }
 * reason: not_found | not_open | closed | full | duplicate
 */
create or replace function public.register_for_event(
  p_event uuid,
  p_reference text,
  p_name text,
  p_organisation text,
  p_job_title text,
  p_email text,
  p_phone text,
  p_attendees int,
  p_member text,
  p_needs text,
  p_consent_updates boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  ev public.events%rowtype;
  taken int;
  new_id uuid;
  today date := (now() at time zone 'Africa/Harare')::date;
begin
  select * into ev from public.events where id = p_event for update;
  if not found or ev.status <> 'published' or ev.is_sample then
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;
  if ev.registration_mode <> 'form' then
    return jsonb_build_object('ok', false, 'reason', 'not_open');
  end if;
  if (ev.date is not null and ev.date < today) or (ev.registration_closes is not null and ev.registration_closes < today) then
    return jsonb_build_object('ok', false, 'reason', 'closed');
  end if;
  if exists (select 1 from public.event_registrations where event_id = p_event and lower(email) = lower(p_email)) then
    return jsonb_build_object('ok', false, 'reason', 'duplicate');
  end if;
  taken := public.event_places_taken(p_event);
  if ev.capacity is not null and taken + p_attendees > ev.capacity then
    return jsonb_build_object('ok', false, 'reason', 'full', 'places_left', greatest(ev.capacity - taken, 0));
  end if;

  insert into public.event_registrations
    (event_id, reference, name, organisation, job_title, email, phone, attendees, member, needs, consent_updates)
  values
    (p_event, p_reference, p_name, p_organisation, nullif(p_job_title, ''), p_email, p_phone, p_attendees, p_member, nullif(p_needs, ''), p_consent_updates)
  returning id into new_id;

  return jsonb_build_object(
    'ok', true,
    'id', new_id,
    'reference', p_reference,
    'places_left', case when ev.capacity is null then null else ev.capacity - taken - p_attendees end
  );
end;
$$;

-- Only the website's server (service role) may call these.
revoke all on function public.register_for_event(uuid, text, text, text, text, text, text, int, text, text, boolean) from public, anon, authenticated;
grant execute on function public.register_for_event(uuid, text, text, text, text, text, text, int, text, text, boolean) to service_role;
revoke all on function public.event_places_taken(uuid) from public, anon;
grant execute on function public.event_places_taken(uuid) to authenticated, service_role;
