-- Reviews for the portfolio (riff.html): run this once in Supabase → SQL Editor → New query → Run.
--
-- What it sets up:
--   * a `reviews` table. Visitors can ADD a review, but can never edit, delete or list the table.
--   * nobody but you ever sees an email address (visitors can't read that column at all).
--   * a review shows up in the jar on the site only after you tick `approved` for it
--     (Table Editor → reviews → click the row's `approved` cell → true → Save).

create table if not exists public.reviews (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name       text not null check (char_length(name) between 1 and 80),
  email      text check (email is null or char_length(email) <= 120),
  review     text not null check (char_length(review) between 1 and 1000),
  page       text not null default 'riff' check (char_length(page) <= 40),
  approved   boolean not null default false
);

alter table public.reviews enable row level security;

-- Start from nothing, then allow only what the site needs.
revoke all on table public.reviews from anon, authenticated;

-- Visitors can insert these four fields (so they can't approve their own review)...
grant insert (name, email, review, page) on table public.reviews to anon, authenticated;
-- ...and can read only these columns: never `email`.
grant select (id, created_at, name, review) on table public.reviews to anon, authenticated;

drop policy if exists "visitors can leave a review" on public.reviews;
create policy "visitors can leave a review" on public.reviews
  for insert to anon, authenticated
  with check (approved = false);

drop policy if exists "approved reviews are public" on public.reviews;
create policy "approved reviews are public" on public.reviews
  for select to anon, authenticated
  using (approved);

-- refresh the API's view of the tables straight away
notify pgrst, 'reload schema';
