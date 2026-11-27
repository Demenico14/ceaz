-- The people attending under each registration (group bookings).
--
-- The person registering (the booker) gives their contact details once on
-- event_registrations. Each person attending gets a row here: the booker
-- (when they're attending) and each colleague they register, with a name
-- (required) and an optional job title and email. Colleagues' phone numbers
-- are never collected.
--
-- Personal data: only signed-in staff can read it; the website writes it with
-- the server-only service role key, right after the registration. Deleting a
-- registration deletes its attendees.

create table if not exists public.event_attendees (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null references public.event_registrations (id) on delete cascade,
  position int not null check (position between 1 and 10),
  name text not null check (char_length(name) between 2 and 120),
  job_title text check (job_title is null or char_length(job_title) <= 120),
  email text check (email is null or char_length(email) between 3 and 200),
  is_booker boolean not null default false,
  created_at timestamptz not null default now(),
  unique (registration_id, position)
);
create index if not exists event_attendees_registration on public.event_attendees (registration_id, position);

alter table public.event_attendees enable row level security;
revoke all on public.event_attendees from anon;
drop policy if exists "Staff read attendees" on public.event_attendees;
create policy "Staff read attendees" on public.event_attendees
  for select to authenticated using ((select private.is_staff()));
drop policy if exists "Admins delete attendees" on public.event_attendees;
create policy "Admins delete attendees" on public.event_attendees
  for delete to authenticated using ((select private.is_admin()));
