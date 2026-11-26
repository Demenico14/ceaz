-- Linked leadership entries: the same person listed in several sections (for
-- example the Presidium and two committees) shares one person_id. The dashboard
-- keeps their name, organisation and photo the same across linked entries;
-- role, bio and approval note stay separate per entry.
--
-- Nothing is linked automatically: staff link entries in the dashboard, which
-- suggests entries with matching names.
--
-- Safe to run before or after the matching website code is deployed: the
-- website reads leaders with or without this column.

alter table public.leaders add column if not exists person_id uuid;

create index if not exists leaders_person_idx on public.leaders (person_id) where person_id is not null;

comment on column public.leaders.person_id is
  'Entries with the same value are the same person: name, organisation and photo are kept in step by the dashboard.';
