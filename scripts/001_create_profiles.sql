-- Create profiles table for both personal and company accounts
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  account_type text not null check (account_type in ('personal', 'company')),
  
  -- Personal account fields
  full_name text,
  bio text,
  interests text[],
  location text,
  
  -- Company account fields
  company_name text,
  cnpj text,
  business_area text,
  company_description text,
  
  -- Common fields
  avatar_url text,
  banner_url text,
  website_url text,
  linkedin_url text,
  github_url text,
  
  -- Metadata
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.profiles enable row level security;

-- RLS Policies
create policy "profiles_select_all"
  on public.profiles for select
  using (true);

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id);

create policy "profiles_delete_own"
  on public.profiles for delete
  using (auth.uid() = id);

-- Create indexes
create index profiles_account_type_idx on public.profiles(account_type);
create index profiles_created_at_idx on public.profiles(created_at desc);
