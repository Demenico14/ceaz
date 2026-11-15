-- Membership applications from the website form. Personal data: only signed-in
-- staff can read them; the website writes them server-side with the service
-- role key (no public insert, so the form's spam and rate checks can't be skipped).
create table public.membership_applications (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  organisation_name text not null,
  trading_name text,
  sector text not null,
  establishment_class text not null,
  employees int not null check (employees > 0),
  city text not null,
  physical_address text not null,
  contact_name text not null,
  job_title text not null,
  email text not null,
  phone text not null,
  nec_registration text,
  heard_about text,
  consent_updates boolean not null default false,
  status text not null default 'new' check (status in ('new', 'contacted', 'approved', 'declined')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);
create index membership_applications_created on public.membership_applications (created_at desc);
create index membership_applications_status on public.membership_applications (status);

create trigger touch before update on public.membership_applications
  for each row execute function public.touch_row();

alter table public.membership_applications enable row level security;
create policy "Staff read applications" on public.membership_applications
  for select to authenticated using ((select private.is_staff()));
create policy "Staff update applications" on public.membership_applications
  for update to authenticated using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "Admins delete applications" on public.membership_applications
  for delete to authenticated using ((select private.is_admin()));
