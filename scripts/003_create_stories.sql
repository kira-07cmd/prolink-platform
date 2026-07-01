-- Create stories table for Instagram-like stories
create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  content text,
  image_url text,
  video_url text,
  
  -- Story expires after 24 hours
  expires_at timestamp with time zone default (timezone('utc'::text, now()) + interval '24 hours') not null,
  
  -- Metadata
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.stories enable row level security;

-- RLS Policies
create policy "stories_select_active"
  on public.stories for select
  using (expires_at > timezone('utc'::text, now()));

create policy "stories_insert_own"
  on public.stories for insert
  with check (auth.uid() = author_id);

create policy "stories_update_own"
  on public.stories for update
  using (auth.uid() = author_id);

create policy "stories_delete_own"
  on public.stories for delete
  using (auth.uid() = author_id);

-- Create indexes
create index stories_author_id_idx on public.stories(author_id);
create index stories_expires_at_idx on public.stories(expires_at);
create index stories_created_at_idx on public.stories(created_at desc);
