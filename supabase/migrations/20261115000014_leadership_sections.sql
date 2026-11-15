-- Leadership page sections (President, Executive committee, Secretariat, and
-- any CEAZ adds), so staff can add, rename, reorder and delete them. The
-- President section is fixed: the website gives it its own layout and quote.
create table public.leadership_sections (
  key text primary key check (key ~ '^[a-z0-9][a-z0-9-]{0,47}$'),
  title text not null check (char_length(btrim(title)) between 1 and 60),
  position int not null default 0,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

insert into public.leadership_sections (key, title, position) values
  ('president', 'President', 0),
  ('executive', 'Executive committee', 1),
  ('secretariat', 'Secretariat', 2)
on conflict (key) do nothing;

-- Deleting a section removes the people in it (the dashboard asks first).
alter table public.leaders drop constraint if exists leaders_section_check;
alter table public.leaders
  add constraint leaders_section_fkey foreign key (section)
  references public.leadership_sections (key) on update cascade on delete cascade;
create index if not exists leaders_section_idx on public.leaders (section, position);

create function private.keep_president_section() returns trigger
  language plpgsql set search_path = ''
  as $$
  begin
    if old.key = 'president' then
      raise exception 'The President section can be renamed but not deleted.' using errcode = 'P0001';
    end if;
    return old;
  end;
  $$;
revoke execute on function private.keep_president_section() from public, anon, authenticated;
create trigger keep_president before delete on public.leadership_sections
  for each row execute function private.keep_president_section();
-- Keys never change once made (people point at them).
create function private.fixed_section_key() returns trigger
  language plpgsql set search_path = ''
  as $$
  begin
    if new.key is distinct from old.key then
      raise exception 'A section''s key can''t change.' using errcode = 'P0001';
    end if;
    return new;
  end;
  $$;
revoke execute on function private.fixed_section_key() from public, anon, authenticated;
create trigger fixed_key before update on public.leadership_sections
  for each row execute function private.fixed_section_key();

create trigger touch before insert or update on public.leadership_sections
  for each row execute function public.touch_row();
create trigger audit after insert or update or delete on public.leadership_sections
  for each row execute function private.write_audit();

alter table public.leadership_sections enable row level security;
create policy "Public reads leadership sections" on public.leadership_sections for select to anon using (true);
create policy "Staff read everything" on public.leadership_sections for select to authenticated using ((select private.is_staff()));
create policy "Staff create" on public.leadership_sections for insert to authenticated with check ((select private.is_staff()));
create policy "Staff edit" on public.leadership_sections for update to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "Admins delete" on public.leadership_sections for delete to authenticated using ((select private.is_admin()));

-- Headings briefly lived in settings; the table replaces them.
delete from public.settings where key = 'leadership_headings';
