-- Adicionar campo de arquivamento às conversas
ALTER TABLE conversations 
ADD COLUMN is_archived BOOLEAN DEFAULT FALSE;

-- Criar índice para melhor performance nas consultas de conversas arquivadas
CREATE INDEX idx_conversations_archived ON conversations(is_archived);

-- Atualizar RLS para incluir conversas arquivadas
-- As políticas existentes já cobrem as conversas arquivadas, mas vamos garantir
-- que usuários possam ver suas próprias conversas arquivadas

-- Política para visualizar conversas arquivadas do próprio usuário
CREATE POLICY "Users can view their own archived conversations" ON conversations
FOR SELECT USING (
  (participant_1_id = auth.uid() OR participant_2_id = auth.uid()) 
  AND is_archived = true
);

-- Política para arquivar/desarquivar conversas
CREATE POLICY "Users can archive their own conversations" ON conversations
FOR UPDATE USING (
  (participant_1_id = auth.uid() OR participant_2_id = auth.uid())
);

-- Comentário explicativo
COMMENT ON COLUMN conversations.is_archived IS 'Indica se a conversa foi arquivada pelo usuário';
