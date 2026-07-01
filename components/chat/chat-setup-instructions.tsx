"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Copy, Database, AlertTriangle } from "lucide-react"
import { useState } from "react"
import { useToast } from "@/hooks/use-toast"

export function ChatSetupInstructions() {
  const [copied, setCopied] = useState(false)
  const { toast } = useToast()

  const sqlScript = `-- Script completo para configurar o sistema de chat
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
  execute function update_conversation_last_message();`

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(sqlScript)
      setCopied(true)
      toast({
        title: "Copiado!",
        description: "Script SQL copiado para a área de transferência"
      })
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível copiar o script",
        variant: "destructive"
      })
    }
  }

  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Database className="w-5 h-5" />
          Configuração do Chat
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert className="border-yellow-600 bg-yellow-900/20">
          <AlertTriangle className="h-4 w-4 text-yellow-400" />
          <AlertDescription className="text-yellow-200">
            <strong>As tabelas de chat não existem no banco de dados.</strong> 
            Você precisa executar o script SQL abaixo no Supabase para ativar o chat.
          </AlertDescription>
        </Alert>

        <div className="space-y-3">
          <h4 className="text-white font-medium">Passos para configurar:</h4>
          <ol className="text-gray-300 space-y-2 list-decimal list-inside">
            <li>Acesse o <strong>Supabase Dashboard</strong></li>
            <li>Vá para <strong>SQL Editor</strong></li>
            <li>Copie o script abaixo</li>
            <li>Cole no editor e execute</li>
            <li>Recarregue esta página</li>
          </ol>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-white font-medium">Script SQL:</h4>
            <Button
              onClick={copyToClipboard}
              size="sm"
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              <Copy className="w-4 h-4 mr-2" />
              {copied ? 'Copiado!' : 'Copiar'}
            </Button>
          </div>
          
          <pre className="bg-gray-800 p-4 rounded-lg text-sm text-gray-300 overflow-auto max-h-96 border border-gray-700">
            {sqlScript}
          </pre>
        </div>

        <Alert className="border-blue-600 bg-blue-900/20">
          <AlertDescription className="text-blue-200">
            <strong>Dica:</strong> Após executar o script, use o botão "Executar Testes de Debug" 
            para verificar se tudo foi configurado corretamente.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  )
}
