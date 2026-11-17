-- Events: an optional promo photo for each event, with an optional caption and
-- credit. Photos are uploaded to the "images" bucket from the dashboard.
alter table public.events add column if not exists image_url text;
alter table public.events add column if not exists image_caption text;
alter table public.events add column if not exists image_credit text;

alter table public.events drop constraint if exists events_image_caption_length;
alter table public.events add constraint events_image_caption_length check (char_length(image_caption) <= 300);
alter table public.events drop constraint if exists events_image_credit_length;
alter table public.events add constraint events_image_credit_length check (char_length(image_credit) <= 120);
