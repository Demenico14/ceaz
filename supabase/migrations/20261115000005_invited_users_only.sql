-- Security fix: only people an admin invited get dashboard access.
-- Before: every new auth user got a profile, and the role was taken from
-- sign-up data a stranger could set themselves. Now a profile (and so any
-- access) is created only for invited users; anyone else who signs up gets
-- nothing. Public sign-ups should also be switched off in Supabase Auth.
create or replace function private.handle_new_user() returns trigger
  language plpgsql security definer set search_path = ''
  as $$
  begin
    if new.invited_at is null then
      return new; -- not invited by an admin: no profile, no access
    end if;
    insert into public.profiles (id, full_name, role)
    values (
      new.id,
      coalesce(new.raw_user_meta_data ->> 'full_name', ''),
      case when new.raw_user_meta_data ->> 'role' = 'admin' then 'admin' else 'editor' end
    );
    return new;
  end;
  $$;
revoke execute on function private.handle_new_user() from public, anon, authenticated;
