-- Adicionar campos para controle de exclusão por usuário
ALTER TABLE conversations 
ADD COLUMN deleted_by_participant_1 BOOLEAN DEFAULT FALSE,
ADD COLUMN deleted_by_participant_2 BOOLEAN DEFAULT FALSE;

-- Criar índices para melhor performance
CREATE INDEX idx_conversations_deleted_p1 ON conversations(deleted_by_participant_1);
CREATE INDEX idx_conversations_deleted_p2 ON conversations(deleted_by_participant_2);

-- Atualizar a query de busca de conversas para filtrar conversas excluídas
-- A query deve ser atualizada no código para:
-- WHERE (participant_1_id = userId AND deleted_by_participant_1 = false) 
--    OR (participant_2_id = userId AND deleted_by_participant_2 = false)

-- Comentários explicativos
COMMENT ON COLUMN conversations.deleted_by_participant_1 IS 'Indica se a conversa foi excluída pelo participante 1';
COMMENT ON COLUMN conversations.deleted_by_participant_2 IS 'Indica se a conversa foi excluída pelo participante 2';
