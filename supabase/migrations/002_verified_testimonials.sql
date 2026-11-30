-- Migration 002: Verified testimonials table (public read only where verified = true)

create table if not exists public.testimonials (
  id uuid default gen_random_uuid() primary key,
  quote text not null,
  author text not null,
  role text not null,
  locale text not null default 'en',
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.testimonials enable row level security;

drop policy if exists "Public can read verified testimonials" on public.testimonials;
create policy "Public can read verified testimonials"
  on public.testimonials for select
  using (verified = true);

revoke insert, update, delete on table public.testimonials from anon, authenticated;
grant select on table public.testimonials to anon, authenticated;
grant all on table public.testimonials to service_role;
