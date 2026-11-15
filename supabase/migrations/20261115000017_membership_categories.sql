-- Membership categories on the Membership page, with their annual fees, so
-- admins can add, edit, reorder and remove them. Money figures: admins write,
-- editors and the public read.
create table public.membership_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 80),
  who text not null default '' check (char_length(who) <= 300),
  examples text[] not null default '{}',
  fee_usd text not null default '' check (char_length(fee_usd) <= 40),
  fee_zig text not null default '' check (char_length(fee_zig) <= 40),
  -- One of the site's own photos (a key such as "housekeeping"), or an uploaded photo's address.
  photo text,
  position int not null default 0,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

-- Start with the four categories the site already shows, keeping any fees already entered.
insert into public.membership_categories (name, who, examples, fee_usd, fee_zig, photo, position)
select c.name, c.who, c.examples,
  coalesce((select value -> 'fees' -> c.key ->> 'usd' from public.settings where key = 'membership_fees'), ''),
  coalesce((select value -> 'fees' -> c.key ->> 'zig' from public.settings where key = 'membership_fees'), ''),
  c.photo, c.position
from (values
  ('hotel-groups', 'Hotel groups', 'Hotel chains, resorts and lodges, including international brands.', array['Hotel groups', 'Resorts and lodges', 'Conference venues'], 'housekeeping', 1),
  ('restaurants', 'Restaurants and fast food', 'Restaurants, cafés, takeaways and quick-service franchises.', array['Restaurants', 'Fast-food franchises', 'Cafés and takeaways'], 'kitchenTeam', 2),
  ('clubs', 'Clubs and venues', 'Night clubs, bars, casinos and entertainment venues.', array['Night clubs and bars', 'Casinos', 'Entertainment venues'], 'waiter', 3),
  ('sme', 'Small and medium enterprises', 'Family businesses, boarding houses, canteens and small caterers.', array['Family-run businesses', 'Boarding and guest houses', 'Canteens and caterers'], 'cafeOwner', 4)
) as c(key, name, who, examples, photo, position);

-- The fees now live on each category; keep only the note in settings.
update public.settings set value = jsonb_build_object('note', coalesce(value ->> 'note', '')) where key = 'membership_fees';

create trigger touch before insert or update on public.membership_categories
  for each row execute function public.touch_row();
create trigger audit after insert or update or delete on public.membership_categories
  for each row execute function private.write_audit();

alter table public.membership_categories enable row level security;
revoke insert, update, delete, truncate on public.membership_categories from anon;
create policy "Public reads membership categories" on public.membership_categories for select to anon using (true);
create policy "Staff read everything" on public.membership_categories for select to authenticated using ((select private.is_staff()));
create policy "Admins create" on public.membership_categories for insert to authenticated with check ((select private.is_admin()));
create policy "Admins edit" on public.membership_categories for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins delete" on public.membership_categories for delete to authenticated using ((select private.is_admin()));
