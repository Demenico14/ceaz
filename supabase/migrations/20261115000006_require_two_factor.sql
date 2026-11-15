-- Two-step sign-in, enforced by the database: staff rights (reading drafts and
-- applications, writing anything, uploading files, the audit log) only apply
-- to sessions that passed the authenticator-app code (aal2). A stolen password
-- alone opens nothing, even with direct API calls.
create or replace function private.is_staff() returns boolean
  language sql stable security definer set search_path = ''
  as $$
    select coalesce((select auth.jwt() ->> 'aal'), '') = 'aal2'
      and exists (select 1 from public.profiles where id = (select auth.uid()))
  $$;

create or replace function private.is_admin() returns boolean
  language sql stable security definer set search_path = ''
  as $$
    select coalesce((select auth.jwt() ->> 'aal'), '') = 'aal2'
      and exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin')
  $$;

-- Before the code step, a signed-in person may read only their own profile
-- (so the sign-in screens know who they are and whether they're set up).
create policy "People read their own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
