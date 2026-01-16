-- =====================================================
-- JewelAI Platform - Initial Database Schema
-- =====================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- =====================================================
-- TABLES
-- =====================================================

-- Profiles table (extends auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  credits integer default 10 not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Generations table
create table public.generations (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  jewellery_type text not null,
  material text not null,
  style text not null,
  background text not null,
  original_image_url text not null,
  generated_images jsonb,
  ai_prompt text,
  credits_used integer default 4 not null,
  status text default 'pending' not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Credit transactions table
create table public.credit_transactions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  amount integer not null,
  type text not null,
  generation_id uuid references public.generations(id) on delete set null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- =====================================================
-- INDEXES
-- =====================================================

create index generations_user_id_idx on public.generations(user_id);
create index generations_created_at_idx on public.generations(created_at desc);
create index credit_transactions_user_id_idx on public.credit_transactions(user_id);

-- =====================================================
-- ROW LEVEL SECURITY
-- =====================================================

alter table public.profiles enable row level security;
alter table public.generations enable row level security;
alter table public.credit_transactions enable row level security;

-- Profiles policies
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Generations policies
create policy "Users can view own generations"
  on public.generations for select
  using (auth.uid() = user_id);

create policy "Users can insert own generations"
  on public.generations for insert
  with check (auth.uid() = user_id);

create policy "Users can update own generations"
  on public.generations for update
  using (auth.uid() = user_id);

-- Credit transactions policies
create policy "Users can view own transactions"
  on public.credit_transactions for select
  using (auth.uid() = user_id);

create policy "Users can insert own transactions"
  on public.credit_transactions for insert
  with check (auth.uid() = user_id);

-- =====================================================
-- FUNCTIONS & TRIGGERS
-- =====================================================

-- Function to handle new user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  -- Create profile
  insert into public.profiles (id, email, credits)
  values (new.id, new.email, 10);
  
  -- Record signup bonus transaction
  insert into public.credit_transactions (user_id, amount, type)
  values (new.id, 10, 'signup_bonus');
  
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to create profile on signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Function to update updated_at timestamp
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Trigger for profiles updated_at
create trigger on_profiles_updated
  before update on public.profiles
  for each row execute procedure public.handle_updated_at();

-- =====================================================
-- STORAGE SETUP (Run in Storage section, not SQL)
-- =====================================================

-- Create buckets:
-- 1. 'uploads' - Private bucket for original images
-- 2. 'generated' - Public bucket for generated images

-- Storage policies for uploads bucket:
-- Policy: "Users can upload own files"
-- INSERT with check: bucket_id = 'uploads' AND auth.uid()::text = (storage.foldername(name))[1]

-- Policy: "Users can view own files"  
-- SELECT using: bucket_id = 'uploads' AND auth.uid()::text = (storage.foldername(name))[1]

-- Note: Generated bucket is public, no additional policies needed
