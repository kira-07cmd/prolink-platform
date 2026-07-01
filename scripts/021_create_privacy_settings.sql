-- Script para criar tabela de configurações de privacidade
-- Execute este script no Supabase SQL Editor

-- Criar tabela se não existir
CREATE TABLE IF NOT EXISTS privacy_settings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    public_profile BOOLEAN DEFAULT true,
    show_online_status BOOLEAN DEFAULT true,
    search_history BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Habilitar RLS
ALTER TABLE privacy_settings ENABLE ROW LEVEL SECURITY;

-- Políticas básicas
DROP POLICY IF EXISTS "Users can manage own privacy settings" ON privacy_settings;
CREATE POLICY "Users can manage own privacy settings" ON privacy_settings
    FOR ALL USING (auth.uid() = user_id);

-- Índice para performance
CREATE INDEX IF NOT EXISTS idx_privacy_settings_user_id ON privacy_settings(user_id);

-- Função para atualizar updated_at
CREATE OR REPLACE FUNCTION update_privacy_settings_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para updated_at
DROP TRIGGER IF EXISTS trigger_update_privacy_settings_updated_at ON privacy_settings;
CREATE TRIGGER trigger_update_privacy_settings_updated_at
    BEFORE UPDATE ON privacy_settings
    FOR EACH ROW
    EXECUTE FUNCTION update_privacy_settings_updated_at();

-- Comentários para documentação
COMMENT ON TABLE privacy_settings IS 'Configurações de privacidade dos usuários';
COMMENT ON COLUMN privacy_settings.user_id IS 'ID do usuário';
COMMENT ON COLUMN privacy_settings.public_profile IS 'Permitir que o perfil seja público';
COMMENT ON COLUMN privacy_settings.show_online_status IS 'Mostrar status online';
COMMENT ON COLUMN privacy_settings.search_history IS 'Salvar histórico de pesquisa';
