-- ============================================================================
-- Migration 003: Marketing Lead Capture (Press-On Size Guide)
-- Run in Supabase Dashboard -> SQL Editor
-- ============================================================================

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  source text not null default 'press_on_guide',
  marketing_consent boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.leads enable row level security;

-- Allow anonymous and authenticated visitors to insert leads
drop policy if exists "leads_anon_insert" on public.leads;
create policy "leads_anon_insert"
  on public.leads
  for insert
  to anon, authenticated
  with check (
    length(trim(email)) >= 5
    and length(trim(email)) <= 200
    and position('@' in email) > 1
  );

-- Explicitly deny direct select/update/delete from client roles (admin uses service_role)
revoke select, update, delete on public.leads from anon, authenticated;
grant insert on public.leads to anon, authenticated;

create index if not exists idx_leads_created_at on public.leads (created_at desc);
