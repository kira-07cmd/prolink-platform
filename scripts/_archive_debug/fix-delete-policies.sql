-- Verificar e corrigir políticas RLS para exclusão de conversas e mensagens

-- Política para excluir mensagens (usuário pode excluir mensagens de suas conversas)
DROP POLICY IF EXISTS "Users can delete messages from their conversations" ON messages;
CREATE POLICY "Users can delete messages from their conversations" ON messages
FOR DELETE USING (
  EXISTS (
    SELECT 1 FROM conversations 
    WHERE conversations.id = messages.conversation_id 
    AND (conversations.participant_1_id = auth.uid() OR conversations.participant_2_id = auth.uid())
  )
);

-- Política para excluir conversas (usuário pode excluir suas próprias conversas)
DROP POLICY IF EXISTS "Users can delete their own conversations" ON conversations;
CREATE POLICY "Users can delete their own conversations" ON conversations
FOR DELETE USING (
  participant_1_id = auth.uid() OR participant_2_id = auth.uid()
);

-- Verificar se as políticas estão ativas
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename IN ('conversations', 'messages') 
AND policyname LIKE '%delete%';

-- Comentário explicativo
COMMENT ON POLICY "Users can delete messages from their conversations" ON messages IS 'Permite usuários excluírem mensagens de suas próprias conversas';
COMMENT ON POLICY "Users can delete their own conversations" ON conversations IS 'Permite usuários excluírem suas próprias conversas';
