-- CEAZ website content and staff accounts.
--
-- Everything the dashboard (/admin) edits lives here. The public site reads
-- published rows with the anonymous key; Row Level Security (RLS) decides
-- who may do what:
--   anyone           read published content
--   editor (staff)   read everything, create and edit content, upload files,
--                    save wage schedules as drafts
--   admin            everything editors can, plus publish wage schedules,
--                    delete content and manage people
-- People are invited by an admin (the server uses the service role key for
-- that alone; it is never sent to a browser).

-- ---------------------------------------------------------------- people

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  role text not null default 'editor' check (role in ('editor', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Role checks used by every policy. SECURITY DEFINER so they can read
-- profiles without recursing through its own policies.
create function public.is_staff() returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from public.profiles where id = (select auth.uid())) $$;

create function public.is_admin() returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin') $$;

revoke execute on function public.is_staff() from public, anon;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_staff() to authenticated;
grant execute on function public.is_admin() to authenticated;

create policy "Staff read all profiles" on public.profiles
  for select to authenticated using ((select public.is_staff()));
-- Names and roles are changed by admins only (from the People page).
create policy "Admins manage profiles" on public.profiles
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- A profile is created when an admin invites someone (role from the invite).
create function public.handle_new_user() returns trigger
  language plpgsql security definer set search_path = ''
  as $$
  begin
    insert into public.profiles (id, full_name, role)
    values (
      new.id,
      coalesce(new.raw_user_meta_data ->> 'full_name', ''),
      case when new.raw_user_meta_data ->> 'role' = 'admin' then 'admin' else 'editor' end
    );
    return new;
  end;
  $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- shared

-- Who last changed a row, and when (shown in the dashboard).
create function public.touch_row() returns trigger
  language plpgsql set search_path = ''
  as $$
  begin
    new.updated_at := now();
    new.updated_by := (select auth.uid());
    return new;
  end;
  $$;

-- ---------------------------------------------------------------- news

create table public.news (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  date date not null default current_date,
  category text not null check (category in ('Wages and CBAs', 'Notice', 'Advocacy', 'Press release', 'Industry')),
  excerpt text not null default '',
  body text not null default '',
  is_sample boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

-- ---------------------------------------------------------------- events

create table public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  type text not null check (type in ('AGM', 'Training', 'Forum', 'Briefing')),
  date date,
  date_label text,
  time text,
  location text not null default '',
  excerpt text not null default '',
  body text not null default '',
  registration_url text,
  is_sample boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

-- ---------------------------------------------------------------- CBA library

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  type text not null check (type in ('main-agreement', 'amendment', 'policy', 'circular')),
  si_number text,
  year int not null check (year between 1980 and 2100),
  sort_date date not null,
  effective_date text not null default '',
  summary text not null default '',
  details text[] not null default '{}',
  file_url text,
  source_url text,
  source_label text,
  is_current_main_agreement boolean not null default false,
  status_note text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

-- Only one current main agreement.
create unique index documents_one_main_agreement on public.documents (is_current_main_agreement)
  where is_current_main_agreement;

-- ---------------------------------------------------------------- wages

create table public.wage_schedules (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  -- draft: being typed or checked (never shown); current: in force; superseded: archive.
  status text not null default 'draft' check (status in ('draft', 'current', 'superseded')),
  effective_from date not null,
  effective_to date,
  source_instrument text not null,
  source_document_slug text,
  currency text not null default 'USD' check (currency in ('USD', 'ZiG')),
  payment_note text,
  rows jsonb not null default '[]',
  allowances jsonb not null default '[]',
  notes text[] not null default '{}',
  verified_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null,
  -- A schedule shown as current must name who checked the figures.
  constraint current_needs_checker check (status <> 'current' or coalesce(trim(verified_by), '') <> '')
);

create unique index wage_schedules_one_current on public.wage_schedules (status) where status = 'current';

-- ---------------------------------------------------------------- FAQs

create table public.faq_groups (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  position int not null default 0,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

create table public.faq_items (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.faq_groups (id) on delete cascade,
  question text not null,
  answer text not null,
  links jsonb not null default '[]',
  position int not null default 0,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);
create index faq_items_group on public.faq_items (group_id);

-- ---------------------------------------------------------------- leadership

create table public.leaders (
  id uuid primary key default gen_random_uuid(),
  section text not null check (section in ('president', 'executive', 'secretariat')),
  name text not null,
  role text not null,
  organisation text not null default '',
  bio text[] not null default '{}',
  photo_url text,
  approval_note text,
  position int not null default 0,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);
create unique index leaders_one_president on public.leaders (section) where section = 'president';

-- Small named settings, e.g. the President's quote.
create table public.settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

-- ---------------------------------------------------------------- legal pages

create table public.legal_pages (
  slug text primary key check (slug in ('privacy', 'terms', 'cookies')),
  title text not null,
  intro text not null default '',
  last_updated date not null default current_date,
  is_draft boolean not null default true,
  -- [{ "heading": "...", "body": "markdown" }]
  sections jsonb not null default '[]',
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

-- ---------------------------------------------------------------- triggers and policies

do $$
declare t text;
begin
  foreach t in array array['news', 'events', 'documents', 'wage_schedules', 'faq_groups', 'faq_items', 'leaders', 'settings', 'legal_pages']
  loop
    execute format('create trigger touch before insert or update on public.%I for each row execute function public.touch_row()', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "Staff read everything" on public.%I for select to authenticated using ((select public.is_staff()))', t);
    execute format('create policy "Admins delete" on public.%I for delete to authenticated using ((select public.is_admin()))', t);
  end loop;

  -- Content editors may create and edit (wage schedules have their own rules below).
  foreach t in array array['news', 'events', 'documents', 'faq_groups', 'faq_items', 'leaders', 'settings', 'legal_pages']
  loop
    execute format('create policy "Staff create" on public.%I for insert to authenticated with check ((select public.is_staff()))', t);
    execute format('create policy "Staff edit" on public.%I for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()))', t);
  end loop;
end $$;

-- Public reads: published entries only; drafts stay private.
create policy "Public reads published news" on public.news for select to anon using (status = 'published');
create policy "Public reads published events" on public.events for select to anon using (status = 'published');
create policy "Public reads published documents" on public.documents for select to anon using (status = 'published');
create policy "Public reads live wage schedules" on public.wage_schedules for select to anon using (status in ('current', 'superseded'));
create policy "Public reads FAQ groups" on public.faq_groups for select to anon using (true);
create policy "Public reads FAQs" on public.faq_items for select to anon using (true);
create policy "Public reads leadership" on public.leaders for select to anon using (true);
create policy "Public reads settings" on public.settings for select to anon using (true);
create policy "Public reads legal pages" on public.legal_pages for select to anon using (true);

-- Wage schedules: editors work on drafts; only admins put a schedule live or change a live one.
create policy "Editors create draft schedules" on public.wage_schedules
  for insert to authenticated with check ((select public.is_admin()) or ((select public.is_staff()) and status = 'draft'));
create policy "Editors edit draft schedules" on public.wage_schedules
  for update to authenticated
  using ((select public.is_admin()) or ((select public.is_staff()) and status = 'draft'))
  with check ((select public.is_admin()) or ((select public.is_staff()) and status = 'draft'));

-- ---------------------------------------------------------------- file storage

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('documents', 'documents', true, 26214400, array['application/pdf']),
  ('images', 'images', true, 8388608, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "Staff upload files" on storage.objects
  for insert to authenticated with check (bucket_id in ('documents', 'images') and (select public.is_staff()));
create policy "Staff replace files" on storage.objects
  for update to authenticated using (bucket_id in ('documents', 'images') and (select public.is_staff()));
create policy "Admins delete files" on storage.objects
  for delete to authenticated using (bucket_id in ('documents', 'images') and (select public.is_admin()));
