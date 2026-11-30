-- 001_lock_entitlements.sql
-- Idempotent migration: ensures Beauty Harmony tables exist, locks Pro entitlements,
-- revokes client feature_usage writes, and enforces free-tier quotas via DB triggers.

-- 0. Ensure Beauty Harmony & Planner tables exist (in case schema.sql wasn't re-run)
create table if not exists public.beauty_profiles (
  user_id uuid references auth.users on delete cascade primary key,
  skin_undertone text not null default 'warm_medium',
  preferred_metal text not null default 'gold_18k',
  natural_eye_color text not null default 'dark_brown',
  hair_tone text not null default 'chestnut',
  hair_texture text not null default 'wavy',
  ring_size_eu text default '52',
  wrist_cm numeric default 15.5,
  cropped_photos jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);

alter table public.beauty_profiles enable row level security;

drop policy if exists "Users can manage own beauty profile" on public.beauty_profiles;
create policy "Users can manage own beauty profile"
  on public.beauty_profiles for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.lookbook_looks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  occasion text not null default 'Daily',
  look_type text not null default 'complete',
  nails_payload jsonb,
  jewelry_payload jsonb,
  hair_payload jsonb,
  lips_payload jsonb,
  eyes_payload jsonb,
  notes text default '',
  created_at timestamptz default now()
);

create index if not exists idx_lookbook_looks_user_created
  on public.lookbook_looks (user_id, created_at desc);

alter table public.lookbook_looks enable row level security;

drop policy if exists "Users can manage own lookbook looks" on public.lookbook_looks;
create policy "Users can manage own lookbook looks"
  on public.lookbook_looks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.beauty_sessions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  category text not null default 'nails',
  session_datetime timestamptz not null,
  recurrence text not null default 'once',
  linked_look_id uuid references public.lookbook_looks(id) on delete set null,
  salon_name text default '',
  notes text default '',
  reminder_24h_enabled boolean not null default true,
  created_at timestamptz default now()
);

create index if not exists idx_beauty_sessions_user_dt
  on public.beauty_sessions (user_id, session_datetime asc);

alter table public.beauty_sessions enable row level security;

drop policy if exists "Users can manage own beauty sessions" on public.beauty_sessions;
create policy "Users can manage own beauty sessions"
  on public.beauty_sessions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

revoke all on table
  public.beauty_profiles,
  public.lookbook_looks,
  public.beauty_sessions
from anon;

grant select, insert, update, delete on table
  public.beauty_profiles,
  public.lookbook_looks,
  public.beauty_sessions
to authenticated;

grant all on table
  public.beauty_profiles,
  public.lookbook_looks,
  public.beauty_sessions
to service_role;

-- 1. Restrict public.profiles privileges for authenticated users:
--    Rows are created solely by public.handle_new_user() trigger.
--    Users may only update non-entitlement profile preference columns.
revoke insert, update on public.profiles from authenticated;
grant update (display_name, studio_brand_name, preferred_language, preferred_currency)
  on public.profiles to authenticated;

drop policy if exists "Users can insert own profile" on public.profiles;

-- Keep existing SELECT policy ("Users can view own profile") and UPDATE policy ("Users can update own profile").

-- 2. Lock public.feature_usage from client-side tampering (keep SELECT policy intact)
revoke insert, update, delete on public.feature_usage from authenticated;

drop policy if exists "Users can insert own feature usage" on public.feature_usage;
drop policy if exists "Users can update own feature usage" on public.feature_usage;

-- 3. Enforce free-tier limits on public.lookbook_looks (max 2 rows when profiles.is_pro = false)
create or replace function public.enforce_lookbook_limits()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_is_pro boolean := false;
  v_count integer := 0;
begin
  select coalesce(p.is_pro, false)
    into v_is_pro
    from public.profiles p
   where p.id = new.user_id;

  if not coalesce(v_is_pro, false) then
    select count(*)
      into v_count
      from public.lookbook_looks l
     where l.user_id = new.user_id;

    if v_count >= 2 then
      raise exception 'Free plan allows up to 2 lookbook looks. Upgrade to Pro for unlimited looks.'
        using errcode = 'P0001';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_enforce_lookbook_limits on public.lookbook_looks;
create trigger trg_enforce_lookbook_limits
  before insert on public.lookbook_looks
  for each row
  execute function public.enforce_lookbook_limits();

-- 4. Enforce free-tier limits on public.beauty_sessions:
--    - max 2 rows when profiles.is_pro = false
--    - reject recurrence <> 'once' for non-Pro users (on INSERT and UPDATE)
create or replace function public.enforce_beauty_session_limits()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_is_pro boolean := false;
  v_count integer := 0;
begin
  select coalesce(p.is_pro, false)
    into v_is_pro
    from public.profiles p
   where p.id = new.user_id;

  if not coalesce(v_is_pro, false) then
    if coalesce(new.recurrence, 'once') <> 'once' then
      raise exception 'Recurring sessions require a Pro subscription.'
        using errcode = 'P0001';
    end if;

    if tg_op = 'INSERT' then
      select count(*)
        into v_count
        from public.beauty_sessions s
       where s.user_id = new.user_id;

      if v_count >= 2 then
        raise exception 'Free plan allows up to 2 scheduled beauty sessions. Upgrade to Pro for unlimited sessions.'
          using errcode = 'P0001';
      end if;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_enforce_beauty_session_limits on public.beauty_sessions;
create trigger trg_enforce_beauty_session_limits
  before insert or update on public.beauty_sessions
  for each row
  execute function public.enforce_beauty_session_limits();
