-- 005_stripe_webhook_idempotency_and_past_due.sql
-- 1) Webhook idempotency ledger (`public.stripe_events`) locked to service_role only.
-- 2) Failed-payment grace tracking (`public.profiles.past_due_since`).

create table if not exists public.stripe_events (
  id text primary key,
  type text,
  received_at timestamptz default now()
);

alter table public.stripe_events enable row level security;

revoke all on table public.stripe_events from anon, authenticated;
grant all on table public.stripe_events to service_role;

alter table public.profiles
  add column if not exists past_due_since timestamptz;

create index if not exists idx_profiles_past_due_cutoff
  on public.profiles (past_due_since)
  where subscription_status = 'past_due' and is_pro = true;

comment on table public.stripe_events is
  'Processed Stripe webhook event IDs for idempotent replay protection (service_role only).';
comment on column public.profiles.past_due_since is
  'UTC timestamp when invoice.payment_failed began; Pro remains active for 3 days before hourly expiry.';
