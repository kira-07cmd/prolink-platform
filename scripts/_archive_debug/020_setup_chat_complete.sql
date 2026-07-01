-- Script completo para configurar o sistema de chat
-- Execute este script no Supabase SQL Editor

-- 1. Criar tabela conversations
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

-- 2. Habilitar RLS na tabela conversations
alter table public.conversations enable row level security;

-- 3. Criar políticas RLS para conversations
drop policy if exists "conversations_select_participant" on public.conversations;
create policy "conversations_select_participant"
  on public.conversations for select
  using (auth.uid() = participant_1_id or auth.uid() = participant_2_id);

drop policy if exists "conversations_insert_participant" on public.conversations;
create policy "conversations_insert_participant"
  on public.conversations for insert
  with check (auth.uid() = participant_1_id or auth.uid() = participant_2_id);

drop policy if exists "conversations_update_participant" on public.conversations;
create policy "conversations_update_participant"
  on public.conversations for update
  using (auth.uid() = participant_1_id or auth.uid() = participant_2_id);

-- 4. Criar índices para conversations
create index if not exists conversations_participant_1_idx on public.conversations(participant_1_id);
create index if not exists conversations_participant_2_idx on public.conversations(participant_2_id);
create index if not exists conversations_last_message_at_idx on public.conversations(last_message_at desc);

-- 5. Criar tabela messages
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

-- 6. Habilitar RLS na tabela messages
alter table public.messages enable row level security;

-- 7. Criar políticas RLS para messages
drop policy if exists "messages_select_conversation_participant" on public.messages;
create policy "messages_select_conversation_participant"
  on public.messages for select
  using (
    exists (
      select 1 from public.conversations 
      where id = conversation_id 
      and (participant_1_id = auth.uid() or participant_2_id = auth.uid())
    )
  );

drop policy if exists "messages_insert_conversation_participant" on public.messages;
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

drop policy if exists "messages_update_conversation_participant" on public.messages;
create policy "messages_update_conversation_participant"
  on public.messages for update
  using (
    exists (
      select 1 from public.conversations 
      where id = conversation_id 
      and (participant_1_id = auth.uid() or participant_2_id = auth.uid())
    )
  );

-- 8. Criar índices para messages
create index if not exists messages_conversation_id_idx on public.messages(conversation_id);
create index if not exists messages_sender_id_idx on public.messages(sender_id);
create index if not exists messages_created_at_idx on public.messages(created_at desc);
create index if not exists messages_is_read_idx on public.messages(is_read);

-- 9. Criar função para atualizar last_message_at
create or replace function update_conversation_last_message()
returns trigger as $$
begin
  update public.conversations
  set 
    last_message_id = new.id,
    last_message_at = new.created_at,
    updated_at = timezone('utc'::text, now())
  where id = new.conversation_id;
  
  return new;
end;
$$ language plpgsql;

-- 10. Criar trigger para atualizar conversa quando nova mensagem é inserida
drop trigger if exists trigger_update_conversation_last_message on public.messages;
create trigger trigger_update_conversation_last_message
  after insert on public.messages
  for each row
  execute function update_conversation_last_message();

-- 11. Verificar se as tabelas foram criadas
SELECT 
  'conversations' as table_name,
  count(*) as row_count 
FROM public.conversations
UNION ALL
SELECT 
  'messages' as table_name,
  count(*) as row_count 
FROM public.messages;

-- 12. Verificar políticas RLS
SELECT 
  tablename,
  policyname,
  cmd
FROM pg_policies 
WHERE schemaname = 'public' 
  AND tablename IN ('conversations', 'messages')
ORDER BY tablename, policyname;
