-- Script para limpar dados duplicados nas tabelas de configurações
-- Execute este script no Supabase SQL Editor APENAS se houver dados duplicados

-- Limpar duplicatas na tabela notification_settings
-- Manter apenas o registro mais recente para cada usuário
WITH duplicates AS (
    SELECT id,
           ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC) as rn
    FROM notification_settings
)
DELETE FROM notification_settings 
WHERE id IN (
    SELECT id FROM duplicates WHERE rn > 1
);

-- Limpar duplicatas na tabela privacy_settings
-- Manter apenas o registro mais recente para cada usuário
WITH duplicates AS (
    SELECT id,
           ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC) as rn
    FROM privacy_settings
)
DELETE FROM privacy_settings 
WHERE id IN (
    SELECT id FROM duplicates WHERE rn > 1
);

-- Verificar se ainda existem duplicatas
SELECT 'notification_settings' as table_name, COUNT(*) as total_records, COUNT(DISTINCT user_id) as unique_users
FROM notification_settings
UNION ALL
SELECT 'privacy_settings' as table_name, COUNT(*) as total_records, COUNT(DISTINCT user_id) as unique_users
FROM privacy_settings;
