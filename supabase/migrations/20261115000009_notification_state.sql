-- The dashboard's notification bell: when each staff member last opened it.
-- Anything newer (applications, messages) counts as unread for them.
create table public.notification_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  seen_at timestamptz not null default now()
);
alter table public.notification_state enable row level security;
create policy "Staff read their own notification state" on public.notification_state
  for select to authenticated using (user_id = (select auth.uid()) and (select private.is_staff()));
create policy "Staff create their own notification state" on public.notification_state
  for insert to authenticated with check (user_id = (select auth.uid()) and (select private.is_staff()));
create policy "Staff update their own notification state" on public.notification_state
  for update to authenticated using (user_id = (select auth.uid()) and (select private.is_staff()))
  with check (user_id = (select auth.uid()));
