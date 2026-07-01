-- Create connections table for user connections/follows
create table if not exists public.connections (
  id uuid primary key default gen_random_uuid(),
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  
  -- Connection status
  status text not null default 'pending' check (status in ('pending', 'accepted', 'blocked')),
  
  -- Metadata
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  -- Prevent self-follow and duplicate connections
  check (follower_id != following_id),
  unique(follower_id, following_id)
);

-- Enable RLS
alter table public.connections enable row level security;

-- RLS Policies
create policy "connections_select_involved"
  on public.connections for select
  using (auth.uid() = follower_id or auth.uid() = following_id);

create policy "connections_insert_own"
  on public.connections for insert
  with check (auth.uid() = follower_id);

create policy "connections_update_involved"
  on public.connections for update
  using (auth.uid() = follower_id or auth.uid() = following_id);

create policy "connections_delete_own"
  on public.connections for delete
  using (auth.uid() = follower_id);

-- Create indexes
create index connections_follower_id_idx on public.connections(follower_id);
create index connections_following_id_idx on public.connections(following_id);
create index connections_status_idx on public.connections(status);
