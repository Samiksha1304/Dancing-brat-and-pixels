-- Fix: a `reviews` table already existed with different columns, so reviews.sql couldn't set it up.
-- This keeps the old table (renamed to reviews_old, nothing is deleted), then creates the right one.
-- Run it once: Supabase → SQL Editor → New query → paste → Run.

alter table if exists public.reviews rename to reviews_old;

create table public.reviews (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name       text not null check (char_length(name) between 1 and 80),
  email      text check (email is null or char_length(email) <= 120),
  review     text not null check (char_length(review) between 1 and 1000),
  page       text not null default 'riff' check (char_length(page) <= 40),
  approved   boolean not null default false
);

alter table public.reviews enable row level security;

revoke all on table public.reviews from anon, authenticated;
grant insert (name, email, review, page) on table public.reviews to anon, authenticated;
grant select (id, created_at, name, review) on table public.reviews to anon, authenticated;

create policy "visitors can leave a review" on public.reviews
  for insert to anon, authenticated
  with check (approved = false);

create policy "approved reviews are public" on public.reviews
  for select to anon, authenticated
  using (approved);

-- refresh the API's view of the tables straight away
notify pgrst, 'reload schema';
