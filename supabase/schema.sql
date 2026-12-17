-- Next-Path starter database schema. Run in Supabase SQL Editor.
create table if not exists public.waitlist (
  id bigint generated always as identity primary key,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.waitlist enable row level security;

-- Public visitors can register their interest; they cannot read the list.
create policy "Anyone can submit interest"
on public.waitlist for insert
to anon, authenticated
with check (length(email) <= 254 and email like '%@%');

-- Do not add a public SELECT policy. Admin access is through the Supabase dashboard.
