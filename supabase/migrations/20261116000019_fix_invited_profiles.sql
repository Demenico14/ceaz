-- Fix: invited people never got a profile (so no dashboard access).
-- Supabase creates the user first and sets invited_at in a separate update,
-- so a trigger on INSERT alone always saw invited_at as empty. Create the
-- profile when invited_at is first set as well. Only Supabase's admin invite
-- (server key) can set invited_at; public sign-ups still get nothing.
create or replace function private.handle_new_user() returns trigger
  language plpgsql security definer set search_path = ''
  as $$
  begin
    if new.invited_at is null then
      return new; -- not invited by an admin: no profile, no access
    end if;
    if tg_op = 'UPDATE' and old.invited_at is not null then
      return new; -- already handled
    end if;
    insert into public.profiles (id, full_name, role)
    values (
      new.id,
      coalesce(new.raw_user_meta_data ->> 'full_name', ''),
      case when new.raw_user_meta_data ->> 'role' = 'admin' then 'admin' else 'editor' end
    )
    on conflict (id) do nothing;
    return new;
  end;
  $$;
revoke execute on function private.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_invited on auth.users;
create trigger on_auth_user_invited after update of invited_at on auth.users
  for each row execute function private.handle_new_user();

-- Give a profile to anyone invited before this fix who still has none.
insert into public.profiles (id, full_name, role)
select u.id, coalesce(u.raw_user_meta_data ->> 'full_name', ''),
       case when u.raw_user_meta_data ->> 'role' = 'admin' then 'admin' else 'editor' end
from auth.users u
where u.invited_at is not null and not exists (select 1 from public.profiles p where p.id = u.id);
