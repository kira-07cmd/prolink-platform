-- Create conversations table for chat
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  participant_1_id uuid not null references public.profiles(id) on delete cascade,
  participant_2_id uuid not null references public.profiles(id) on delete cascade,
  
  -- Last message info for quick access
  last_message_id uuid,
  last_message_at timestamp with time zone,
  
  -- Metadata
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  -- Prevent duplicate conversations and self-chat
  check (participant_1_id != participant_2_id),
  unique(least(participant_1_id, participant_2_id), greatest(participant_1_id, participant_2_id))
);

-- Enable RLS
alter table public.conversations enable row level security;

-- RLS Policies
create policy "conversations_select_participant"
  on public.conversations for select
  using (auth.uid() = participant_1_id or auth.uid() = participant_2_id);

create policy "conversations_insert_participant"
  on public.conversations for insert
  with check (auth.uid() = participant_1_id or auth.uid() = participant_2_id);

create policy "conversations_update_participant"
  on public.conversations for update
  using (auth.uid() = participant_1_id or auth.uid() = participant_2_id);

-- Create indexes
create index conversations_participant_1_idx on public.conversations(participant_1_id);
create index conversations_participant_2_idx on public.conversations(participant_2_id);
create index conversations_last_message_at_idx on public.conversations(last_message_at desc);
