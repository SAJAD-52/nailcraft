-- NailCraft Studio — Supabase PostgreSQL Schema & Row Level Security (RLS)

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

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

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

create policy "Users can view own feature usage"
  on public.feature_usage for select
  using (auth.uid() = user_id);

create policy "Users can insert own feature usage"
  on public.feature_usage for insert
  with check (auth.uid() = user_id);

create policy "Users can update own feature usage"
  on public.feature_usage for update
  using (auth.uid() = user_id);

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

create policy "Users can manage own nail events"
  on public.nail_events for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
