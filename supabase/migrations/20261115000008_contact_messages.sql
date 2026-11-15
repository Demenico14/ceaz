-- Messages from the website's contact form. Personal data: only signed-in
-- staff (with two-step sign-in) can read them; the website writes them
-- server-side with the service role key, after its spam checks.
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  name text not null,
  organisation text,
  email text not null,
  phone text,
  subject text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'replied', 'closed')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);
create index contact_messages_created on public.contact_messages (created_at desc);
create index contact_messages_status on public.contact_messages (status);

create trigger touch before update on public.contact_messages
  for each row execute function public.touch_row();
create trigger audit after insert or update or delete on public.contact_messages
  for each row execute function private.write_audit();

alter table public.contact_messages enable row level security;
create policy "Staff read messages" on public.contact_messages
  for select to authenticated using ((select private.is_staff()));
create policy "Staff update messages" on public.contact_messages
  for update to authenticated using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "Admins delete messages" on public.contact_messages
  for delete to authenticated using ((select private.is_admin()));
