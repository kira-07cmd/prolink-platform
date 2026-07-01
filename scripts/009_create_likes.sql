-- Create likes table for post likes
create table if not exists public.likes (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  
  -- Metadata
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  -- Prevent duplicate likes
  unique(post_id, user_id)
);

-- Enable RLS
alter table public.likes enable row level security;

-- RLS Policies
create policy "likes_select_all"
  on public.likes for select
  using (true);

create policy "likes_insert_own"
  on public.likes for insert
  with check (auth.uid() = user_id);

create policy "likes_delete_own"
  on public.likes for delete
  using (auth.uid() = user_id);

-- Create indexes
create index likes_post_id_idx on public.likes(post_id);
create index likes_user_id_idx on public.likes(user_id);
