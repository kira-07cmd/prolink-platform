-- Script para corrigir problemas de upsert com constraints únicas
-- Execute este script no Supabase SQL Editor

-- Função para fazer upsert nas configurações de notificação
CREATE OR REPLACE FUNCTION upsert_notification_settings(
    p_user_id UUID,
    p_new_connections BOOLEAN,
    p_messages BOOLEAN,
    p_recommended_jobs BOOLEAN,
    p_connection_updates BOOLEAN
)
RETURNS VOID AS $$
BEGIN
    INSERT INTO notification_settings (
        user_id,
        new_connections,
        messages,
        recommended_jobs,
        connection_updates,
        created_at,
        updated_at
    ) VALUES (
        p_user_id,
        p_new_connections,
        p_messages,
        p_recommended_jobs,
        p_connection_updates,
        NOW(),
        NOW()
    )
    ON CONFLICT (user_id) 
    DO UPDATE SET
        new_connections = EXCLUDED.new_connections,
        messages = EXCLUDED.messages,
        recommended_jobs = EXCLUDED.recommended_jobs,
        connection_updates = EXCLUDED.connection_updates,
        updated_at = NOW();
END;
$$ LANGUAGE plpgsql;

-- Função para fazer upsert nas configurações de privacidade
CREATE OR REPLACE FUNCTION upsert_privacy_settings(
    p_user_id UUID,
    p_public_profile BOOLEAN,
    p_show_online_status BOOLEAN,
    p_search_history BOOLEAN
)
RETURNS VOID AS $$
BEGIN
    INSERT INTO privacy_settings (
        user_id,
        public_profile,
        show_online_status,
        search_history,
        created_at,
        updated_at
    ) VALUES (
        p_user_id,
        p_public_profile,
        p_show_online_status,
        p_search_history,
        NOW(),
        NOW()
    )
    ON CONFLICT (user_id) 
    DO UPDATE SET
        public_profile = EXCLUDED.public_profile,
        show_online_status = EXCLUDED.show_online_status,
        search_history = EXCLUDED.search_history,
        updated_at = NOW();
END;
$$ LANGUAGE plpgsql;

-- Comentários para documentação
COMMENT ON FUNCTION upsert_notification_settings IS 'Função para inserir ou atualizar configurações de notificação';
COMMENT ON FUNCTION upsert_privacy_settings IS 'Função para inserir ou atualizar configurações de privacidade';
