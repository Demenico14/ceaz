-- Registration through the website only (no "email the office"), with a waiting list.
--
-- 1. Events no longer offer email registration: every event that used it now
--    uses the website form. Options left: 'form' (default), 'link' (a
--    partner's own page) and 'none' (no registration needed).
-- 2. When an event is full, the form puts people on a waiting list
--    (status 'waitlisted') instead of turning them away. Waitlisted places
--    don't count towards the limit; staff move people to 'registered' in the
--    dashboard when a place frees up.
--
-- Safe to run before or after the matching website code is deployed.

update public.events set registration_mode = 'form' where registration_mode = 'email';
alter table public.events alter column registration_mode set default 'form';
alter table public.events drop constraint if exists events_registration_mode_check;
alter table public.events add constraint events_registration_mode_check
  check (registration_mode in ('form', 'link', 'none'));

alter table public.event_registrations drop constraint if exists event_registrations_status_check;
alter table public.event_registrations add constraint event_registrations_status_check
  check (status in ('registered', 'waitlisted', 'attended', 'cancelled'));

-- Places taken: registered and attended only (not cancelled, not waitlisted).
create or replace function public.event_places_taken(p_event uuid)
returns int
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(sum(attendees), 0)::int
  from public.event_registrations
  where event_id = p_event and status in ('registered', 'attended')
$$;

/*
 * Registers someone for an event, or puts them on the waiting list when it's full.
 * Returns a json object:
 *   { ok: true, id, reference, waitlisted, places_left }  or  { ok: false, reason }
 * reason: not_found | not_open | closed | duplicate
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
  full_now boolean;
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
  full_now := ev.capacity is not null and taken + p_attendees > ev.capacity;

  insert into public.event_registrations
    (event_id, reference, name, organisation, job_title, email, phone, attendees, member, needs, consent_updates, status)
  values
    (p_event, p_reference, p_name, p_organisation, nullif(p_job_title, ''), p_email, p_phone, p_attendees, p_member,
     nullif(p_needs, ''), p_consent_updates, case when full_now then 'waitlisted' else 'registered' end)
  returning id into new_id;

  return jsonb_build_object(
    'ok', true,
    'id', new_id,
    'reference', p_reference,
    'waitlisted', full_now,
    'places_left', case when ev.capacity is null then null else greatest(ev.capacity - taken - case when full_now then 0 else p_attendees end, 0) end
  );
end;
$$;

revoke all on function public.register_for_event(uuid, text, text, text, text, text, text, int, text, text, boolean) from public, anon, authenticated;
grant execute on function public.register_for_event(uuid, text, text, text, text, text, text, int, text, text, boolean) to service_role;
