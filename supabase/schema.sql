-- NailCraft Studio — Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Safe to re-run (idempotent policies & trigger)

-- 1. User Profiles (linked to auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  display_name text,
  studio_brand_name text default 'NailCraft Studio',
  preferred_language text default 'en',
  preferred_currency text default 'USD',
  is_pro boolean default false,
  stripe_customer_id text,
  stripe_subscription_id text,
  subscription_status text default 'free',
  current_period_end timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Automatically create a profile row whenever a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(coalesce(new.email, ''), '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Pro Feature Trial Usage Tracker (2 free uses per Pro feature)
create table if not exists public.feature_usage (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  feature_key text not null,
  uses_count integer default 0 check (uses_count >= 0),
  last_used_at timestamptz default now(),
  unique (user_id, feature_key)
);

alter table public.feature_usage enable row level security;

drop policy if exists "Users can view own feature usage" on public.feature_usage;
create policy "Users can view own feature usage"
  on public.feature_usage for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own feature usage" on public.feature_usage;
create policy "Users can insert own feature usage"
  on public.feature_usage for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own feature usage" on public.feature_usage;
create policy "Users can update own feature usage"
  on public.feature_usage for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Saved Designs (Cloud Wardrobe)
create table if not exists public.saved_designs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  occasion text,
  design_payload jsonb not null,
  created_at timestamptz default now()
);

alter table public.saved_designs enable row level security;

drop policy if exists "Users can manage own saved designs" on public.saved_designs;
create policy "Users can manage own saved designs"
  on public.saved_designs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. Press-On 10-Nail Size Profile
create table if not exists public.press_on_profiles (
  user_id uuid references auth.users on delete cascade primary key,
  pixels_per_mm numeric default 3.78,
  sizes_json jsonb not null,
  updated_at timestamptz default now()
);

alter table public.press_on_profiles enable row level security;

drop policy if exists "Users can manage own press-on profile" on public.press_on_profiles;
create policy "Users can manage own press-on profile"
  on public.press_on_profiles for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 5. Event Nail Countdowns & Refill Reminders
create table if not exists public.nail_events (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  event_date date not null,
  occasion text,
  refill_interval_days integer default 21,
  created_at timestamptz default now()
);

alter table public.nail_events enable row level security;

drop policy if exists "Users can manage own nail events" on public.nail_events;
create policy "Users can manage own nail events"
  on public.nail_events for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 6. Custom Client Bare-Nail Hand & Foot Photo Templates
create table if not exists public.user_canvas_photos (
  user_id uuid references auth.users on delete cascade primary key,
  hand_template jsonb,
  foot_template jsonb,
  updated_at timestamptz default now()
);

alter table public.user_canvas_photos enable row level security;

drop policy if exists "Users can manage own canvas photos" on public.user_canvas_photos;
create policy "Users can manage own canvas photos"
  on public.user_canvas_photos for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 7. Required Table Privileges for Supabase Roles (prevents Postgres 42501 permission denied)
grant usage on schema public to anon, authenticated, service_role;

revoke all on table
  public.profiles,
  public.feature_usage,
  public.saved_designs,
  public.press_on_profiles,
  public.nail_events,
  public.user_canvas_photos
from anon;

grant select, insert, update, delete on table
  public.profiles,
  public.feature_usage,
  public.saved_designs,
  public.press_on_profiles,
  public.nail_events,
  public.user_canvas_photos
to authenticated;

grant all on table
  public.profiles,
  public.feature_usage,
  public.saved_designs,
  public.press_on_profiles,
  public.nail_events,
  public.user_canvas_photos
to service_role;

-- 8. Global Site & Tracking Settings (Server/Admin-managed via service_role only)
create table if not exists public.site_settings (
  id text primary key default 'global',
  meta_pixel_id text default '',
  meta_capi_token text default '',
  ga4_id text default '',
  gtm_id text default '',
  tiktok_pixel_id text default '',
  pinterest_tag_id text default '',
  promo_banner_enabled boolean default false,
  promo_banner_text text default '',
  free_trial_limit integer default 1 check (free_trial_limit >= 0 and free_trial_limit <= 5),
  default_brand_name text default 'NailCraft Studio',
  updated_at timestamptz default now()
);

alter table public.site_settings enable row level security;

revoke all on table public.site_settings from anon, authenticated;
grant all on table public.site_settings to service_role;

