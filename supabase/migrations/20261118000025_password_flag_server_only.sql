-- Security fix (Supabase advisor 0029): public.password_changed() let a signed-in
-- person clear their own "choose a new password" flag through the API without
-- changing the password, so someone given a temporary password by a super
-- admin could keep using it. The flag is now cleared by the server (service
-- key) only after the password has really changed (app/admin/auth-actions.ts).
drop function if exists public.password_changed();
