-- 006_subscription_cancel_at_period_end.sql
-- Tracks whether a Stripe subscription is scheduled to cancel at period/trial end
-- so the UI can distinguish active renewing trials/subscriptions from cancelled ones.

alter table public.profiles
  add column if not exists cancel_at_period_end boolean not null default false;

comment on column public.profiles.cancel_at_period_end is
  'Synced from Stripe Subscription cancel_at_period_end via webhook; true when user cancelled in Billing Portal before period/trial end.';
