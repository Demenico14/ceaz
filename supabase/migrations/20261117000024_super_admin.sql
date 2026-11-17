-- Super admins: a third role above admins, for looking after people and their
-- accounts. Following least privilege and separation of duties (OWASP, NIST
-- SP 800-53 AC-2/AC-6, Google Workspace admin guidance):
--
--   Editors write drafts.
--   Admins publish and run the site, and look after EDITORS only (invite,
--   revoke, remove, reset two-step sign-in, send a password reset link).
--   Super admins do everything admins do, plus look after ADMINS and other
--   super admins, grant or remove the admin and super admin roles, set a
--   temporary password, and sign someone out everywhere.
--
-- Nobody, super admins included, can see a password or an authenticator
-- secret: Supabase stores only hashes. There must always be at least one
-- super admin with access, so the dashboard can't be locked out.

-- 1. The role.
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('editor', 'admin', 'superadmin'));

-- After a super admin sets a temporary password, the person must choose their
-- own at their next sign-in.
alter table public.profiles add column if not exists must_change_password boolean not null default false;

-- 2. Role checks. Super admins count as admins everywhere admins are allowed.
create or replace function private.is_admin() returns boolean
  language sql stable security definer set search_path = ''
  as $$
    select coalesce((select auth.jwt() ->> 'aal'), '') = 'aal2'
      and exists (select 1 from public.profiles where id = (select auth.uid()) and role in ('admin', 'superadmin') and not revoked)
  $$;

create or replace function private.is_super_admin() returns boolean
  language sql stable security definer set search_path = ''
  as $$
    select coalesce((select auth.jwt() ->> 'aal'), '') = 'aal2'
      and exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'superadmin' and not revoked)
  $$;
revoke execute on function private.is_super_admin() from public, anon;
grant execute on function private.is_super_admin() to authenticated;

-- 3. Who may change whom. Admins only touch editors and can't make anyone an
-- admin; super admins may change anyone. (Server actions also stop people
-- changing their own role or access.)
drop policy if exists "Admins manage profiles" on public.profiles;
create policy "Super admins add profiles" on public.profiles for insert to authenticated
  with check ((select private.is_super_admin()));
create policy "Admins change editors, super admins anyone" on public.profiles for update to authenticated
  using ((select private.is_super_admin()) or ((select private.is_admin()) and role = 'editor'))
  with check ((select private.is_super_admin()) or ((select private.is_admin()) and role = 'editor'));
create policy "Admins remove editors, super admins anyone" on public.profiles for delete to authenticated
  using ((select private.is_super_admin()) or ((select private.is_admin()) and role = 'editor'));

-- 4. Never leave the dashboard without a super admin who can get in (this
-- replaces "at least one admin": every super admin is also an admin).
create or replace function private.keep_an_admin() returns trigger
  language plpgsql security definer set search_path = ''
  as $$
  begin
    if not exists (select 1 from public.profiles where role = 'superadmin' and not revoked) then
      raise exception 'There must always be at least one super admin with access.' using errcode = 'P0001';
    end if;
    return null;
  end;
  $$;

-- 5. The person clears their own "choose a new password" flag once they have.
create or replace function public.password_changed() returns void
  language sql security definer set search_path = ''
  as $$
    update public.profiles set must_change_password = false
    where id = (select auth.uid()) and must_change_password;
  $$;
revoke execute on function public.password_changed() from public, anon;
grant execute on function public.password_changed() to authenticated;

-- 6. "Sign out everywhere": ends every session (and refresh token) a person
-- has. Called by the server with the service key only, after it has checked
-- the caller is allowed.
create or replace function public.end_all_sessions(target uuid) returns integer
  language plpgsql security definer set search_path = ''
  as $$
  declare n integer;
  begin
    delete from auth.sessions where user_id = target;
    get diagnostics n = row_count;
    return n;
  end;
  $$;
revoke execute on function public.end_all_sessions(uuid) from public, anon, authenticated;
grant execute on function public.end_all_sessions(uuid) to service_role;

-- 7. Audit log: say "super admin" in words, and don't log the password flag
-- as an edit (the account action itself is logged by the server).
create or replace function private.write_audit() returns trigger
  language plpgsql security definer set search_path = ''
  as $$
  declare
    r jsonb := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
    o jsonb := case when tg_op = 'INSERT' then '{}'::jsonb else to_jsonb(old) end;
    who uuid := (select auth.uid());
    act text;
    diff jsonb := '{}'::jsonb;
    k text;
  begin
    if tg_op = 'INSERT' then act := 'created';
    elsif tg_op = 'DELETE' then act := 'deleted';
    elsif tg_table_name = 'profiles' and (o ->> 'revoked') is distinct from (r ->> 'revoked') then
      act := case when (r ->> 'revoked')::boolean then 'revoked access for' else 'restored access for' end;
    elsif (o ->> 'review_requested_at') is null and (r ->> 'review_requested_at') is not null then
      act := 'asked to publish';
    elsif (o ->> 'status') is distinct from (r ->> 'status') then
      act := case r ->> 'status'
        when 'published' then 'published'
        when 'current' then 'made current'
        when 'superseded' then 'archived'
        when 'draft' then 'moved to draft'
        else 'marked ' || (r ->> 'status') end;
    elsif tg_table_name = 'profiles' and (o ->> 'role') is distinct from (r ->> 'role') then
      act := 'changed role to ' || case r ->> 'role' when 'superadmin' then 'super admin' else r ->> 'role' end || ' for';
    else act := 'edited';
    end if;

    if tg_op = 'UPDATE' then
      for k in select jsonb_object_keys(r) loop
        if k not in ('updated_at', 'updated_by', 'review_requested_at', 'review_requested_by', 'onboarded_at', 'must_change_password') and (r -> k) is distinct from (o -> k) then
          diff := diff || jsonb_build_object(k, case
            when k in ('status', 'role', 'revoked', 'category', 'type', 'date', 'is_sample', 'is_current_main_agreement', 'is_draft', 'last_updated', 'effective_from', 'effective_to')
              then jsonb_build_object('from', o -> k, 'to', r -> k)
            else to_jsonb('changed'::text) end);
        end if;
      end loop;
      if diff = '{}'::jsonb and act = 'edited' then return null; end if;
    end if;

    insert into public.audit_log (actor, actor_name, action, table_name, row_id, label, changes)
    values (
      who,
      coalesce((select p.full_name from public.profiles p where p.id = who), case when who is null then 'Website' else '' end),
      act,
      tg_table_name,
      coalesce(r ->> 'id', r ->> 'slug', r ->> 'key'),
      coalesce(r ->> 'title', r ->> 'name', r ->> 'organisation_name', r ->> 'question', r ->> 'full_name', r ->> 'key', ''),
      diff
    );
    return null;
  end;
  $$;
revoke execute on function private.write_audit() from public, anon, authenticated;
