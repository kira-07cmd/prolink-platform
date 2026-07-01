-- Trigger para atualizar last_message_at e last_message_id quando uma nova mensagem é inserida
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

-- Criar trigger
drop trigger if exists trigger_update_conversation_last_message on public.messages;
create trigger trigger_update_conversation_last_message
  after insert on public.messages
  for each row
  execute function update_conversation_last_message();

-- Função para marcar mensagens como lidas quando o usuário visualiza a conversa
create or replace function mark_messages_as_read()
returns trigger as $$
begin
  -- Marcar como lidas apenas mensagens que não foram enviadas pelo próprio usuário
  update public.messages
  set 
    is_read = true,
    read_at = timezone('utc'::text, now())
  where 
    conversation_id = new.id 
    and sender_id != auth.uid()
    and is_read = false;
  
  return new;
end;
$$ language plpgsql;

-- Trigger para marcar mensagens como lidas quando a conversa é acessada
-- (Este trigger seria chamado quando o usuário acessa a conversa)
-- Por enquanto, vamos fazer isso manualmente no código
