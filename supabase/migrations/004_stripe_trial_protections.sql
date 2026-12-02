-- 004_stripe_trial_protections.sql
-- Adds one-trial-per-user and 24-hour trial-end reminder columns to public.profiles,
-- and schedules an hourly pg_cron job invoking the `trial-reminder` Supabase Edge Function.

alter table public.profiles
  add column if not exists trial_used boolean not null default false,
  add column if not exists trial_end timestamptz,
  add column if not exists trial_reminder_sent boolean not null default false;

create index if not exists idx_profiles_trial_reminder
  on public.profiles (trial_end)
  where subscription_status = 'trialing' and trial_reminder_sent = false;

comment on column public.profiles.trial_used is
  'Set to true by server webhook when a subscription starts with a free trial (prevents repeat trials).';
comment on column public.profiles.trial_end is
  'UTC timestamp when the current Stripe free trial ends (populated from Stripe subscription.trial_end).';
comment on column public.profiles.trial_reminder_sent is
  'Idempotency guard set to true once the 24-hour pre-charge Resend reminder email has been sent.';

-- Optional hourly pg_cron -> pg_net schedule calling the `trial-reminder` Edge Function.
-- Prerequisite in Supabase Dashboard (Database -> Extensions & SQL Vault):
--   1) Enable extensions: pg_cron, pg_net
--   2) Store secrets in Vault:
--      select vault.create_secret('https://<YOUR_PROJECT_REF>.supabase.co', 'project_url');
--      select vault.create_secret('<YOUR_SUPABASE_SERVICE_ROLE_KEY>', 'service_role_key');
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
  end if;
  if exists (select 1 from pg_available_extensions where name = 'pg_net') then
    create extension if not exists pg_net;
  end if;
exception
  when others then
    null;
end
$$;

do $$
declare
  v_job_id bigint;
begin
  if to_regnamespace('cron') is not null and to_regnamespace('net') is not null then
    select jobid into v_job_id
      from cron.job
     where jobname = 'imebeauty-trial-reminder-hourly'
     limit 1;

    if v_job_id is not null then
      perform cron.unschedule(v_job_id);
    end if;

    perform cron.schedule(
      'imebeauty-trial-reminder-hourly',
      '0 * * * *',
      $cron$
      select
        net.http_post(
          url := (
            select decrypted_secret
              from vault.decrypted_secrets
             where name = 'project_url'
             limit 1
          ) || '/functions/v1/trial-reminder',
          headers := jsonb_build_object(
            'Content-Type', 'application/json',
            'Authorization', 'Bearer ' || (
              select decrypted_secret
                from vault.decrypted_secrets
               where name = 'service_role_key'
               limit 1
            )
          ),
          body := '{}'::jsonb
        ) as request_id;
      $cron$
    );
  end if;
exception
  when others then
    null;
end
$$;
