-- Create messages table for chat messages
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  
  -- Message content
  content text not null,
  message_type text not null default 'text' check (message_type in ('text', 'image', 'file')),
  file_url text,
  
  -- Message status
  is_read boolean default false,
  read_at timestamp with time zone,
  
  -- Metadata
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.messages enable row level security;

-- RLS Policies
create policy "messages_select_conversation_participant"
  on public.messages for select
  using (
    exists (
      select 1 from public.conversations 
      where id = conversation_id 
      and (participant_1_id = auth.uid() or participant_2_id = auth.uid())
    )
  );

create policy "messages_insert_conversation_participant"
  on public.messages for insert
  with check (
    auth.uid() = sender_id and
    exists (
      select 1 from public.conversations 
      where id = conversation_id 
      and (participant_1_id = auth.uid() or participant_2_id = auth.uid())
    )
  );

create policy "messages_update_conversation_participant"
  on public.messages for update
  using (
    exists (
      select 1 from public.conversations 
      where id = conversation_id 
      and (participant_1_id = auth.uid() or participant_2_id = auth.uid())
    )
  );

-- Create indexes
create index messages_conversation_id_idx on public.messages(conversation_id);
create index messages_sender_id_idx on public.messages(sender_id);
create index messages_created_at_idx on public.messages(created_at desc);
create index messages_is_read_idx on public.messages(is_read);
