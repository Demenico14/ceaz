-- News: an optional lead photo for each story, with an optional caption and
-- credit. Photos are uploaded to the "images" bucket from the dashboard.
alter table public.news add column if not exists image_url text;
alter table public.news add column if not exists image_caption text;
alter table public.news add column if not exists image_credit text;

alter table public.news drop constraint if exists news_image_caption_length;
alter table public.news add constraint news_image_caption_length check (char_length(image_caption) <= 300);
alter table public.news drop constraint if exists news_image_credit_length;
alter table public.news add constraint news_image_credit_length check (char_length(image_credit) <= 120);
