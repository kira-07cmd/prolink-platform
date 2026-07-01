-- Create experiences table for user work experience
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  company_name text not null,
  position text not null,
  description text,
  start_date date not null,
  end_date date,
  is_current boolean default false,
  location text,
  
  -- Metadata
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.experiences enable row level security;

-- RLS Policies
create policy "experiences_select_own"
  on public.experiences for select
  using (auth.uid() = user_id);

create policy "experiences_insert_own"
  on public.experiences for insert
  with check (auth.uid() = user_id);

create policy "experiences_update_own"
  on public.experiences for update
  using (auth.uid() = user_id);

create policy "experiences_delete_own"
  on public.experiences for delete
  using (auth.uid() = user_id);

-- Create indexes
create index experiences_user_id_idx on public.experiences(user_id);
create index experiences_start_date_idx on public.experiences(start_date desc);
