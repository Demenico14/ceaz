-- Partners ("Working with" on the home page, and the Partners page), so admins
-- can add, edit, reorder and remove them from the dashboard. Admins write,
-- editors and the public read.
create table public.partners (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 120),
  short_name text not null check (char_length(btrim(short_name)) between 1 and 30),
  relationship text not null default '' check (char_length(relationship) <= 400),
  -- The partner's own website, and/or its profile page elsewhere (for example TBCZ's directory).
  url text check (url is null or url ~ '^https://'),
  profile_url text check (profile_url is null or profile_url ~ '^https://'),
  -- An uploaded logo's address. Shown only while logo_permission is on.
  logo text,
  logo_permission boolean not null default false,
  position int not null default 0,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

create trigger touch before insert or update on public.partners
  for each row execute function public.touch_row();
create trigger audit after insert or update or delete on public.partners
  for each row execute function private.write_audit();

alter table public.partners enable row level security;
revoke insert, update, delete, truncate on public.partners from anon;
create policy "Public reads partners" on public.partners for select to anon using (true);
create policy "Staff read everything" on public.partners for select to authenticated using ((select private.is_staff()));
create policy "Admins create" on public.partners for insert to authenticated with check ((select private.is_admin()));
create policy "Admins edit" on public.partners for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins delete" on public.partners for delete to authenticated using ((select private.is_admin()));

-- The six partners the site already showed (logos uploaded to the images bucket on 25 November 2026).
insert into public.partners (name, short_name, relationship, url, profile_url, logo, logo_permission, position) values
 ('National Employment Council for the Catering Industry','NEC Catering','The bargaining council where CEAZ represents employers, opposite ZCHWU.','https://neccatering.co.zw',null,'https://fmkqhmbqqskuoxjcdmex.supabase.co/storage/v1/object/public/images/2026-11-25/nec-catering-logo-e9a3d5e4.webp',true,1),
 ('Catering Industry Pension Fund','CIPF','The industry''s pension fund, which CEAZ helped establish. CEAZ represents employers on its Board of Trustees.','https://cipf.co.zw',null,'https://fmkqhmbqqskuoxjcdmex.supabase.co/storage/v1/object/public/images/2026-11-25/cipf-logo-95b26909.png',true,2),
 ('Hospitality Association of Zimbabwe','HAZ','CEAZ is the human resources arm of the industry and HAZ covers operations. The two work together on advocacy and industry forums.',null,'https://tbcz.co.zw/associations/haz','https://fmkqhmbqqskuoxjcdmex.supabase.co/storage/v1/object/public/images/2026-11-25/haz-logo-047ef09c.webp',true,3),
 ('Tourism Business Council of Zimbabwe','TBCZ','CEAZ is a sub-sector affiliated to TBCZ, and joins it in advocacy and industry forums.','https://tbcz.co.zw',null,'https://fmkqhmbqqskuoxjcdmex.supabase.co/storage/v1/object/public/images/2026-11-25/tbcz-logo-4049a1ab.png',true,4),
 ('Restaurant Operators'' Association of Zimbabwe','ROAZ','ROAZ is a member of CEAZ, with a seat on the Executive Committee representing restaurant owners.',null,'https://tbcz.co.zw/associations/roaz','https://fmkqhmbqqskuoxjcdmex.supabase.co/storage/v1/object/public/images/2026-11-25/roaz-logo-a9088b87.webp',true,5),
 ('Employers'' Confederation of Zimbabwe','EMCOZ','CEAZ is a sub-sector affiliated to EMCOZ.',null,null,'https://fmkqhmbqqskuoxjcdmex.supabase.co/storage/v1/object/public/images/2026-11-25/emcoz-logo-1458ac11.png',true,6);
