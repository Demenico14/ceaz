-- Keep the role helpers and the sign-up trigger out of the public API
-- (Supabase security advisor). Policies keep working: they reference the
-- functions themselves, not their names.
create schema if not exists private;
grant usage on schema private to authenticated;
alter function public.is_staff() set schema private;
alter function public.is_admin() set schema private;
alter function public.handle_new_user() set schema private;
revoke execute on function private.handle_new_user() from public, anon, authenticated;
