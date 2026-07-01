-- Script para criar tabela de configurações de aparência
-- Execute este script no Supabase SQL Editor

-- Criar tabela se não existir
CREATE TABLE IF NOT EXISTS appearance_settings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    theme VARCHAR(20) DEFAULT 'dark' CHECK (theme IN ('light', 'dark', 'system')),
    font_size VARCHAR(20) DEFAULT 'medium' CHECK (font_size IN ('small', 'medium', 'large')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Habilitar RLS
ALTER TABLE appearance_settings ENABLE ROW LEVEL SECURITY;

-- Políticas básicas
DROP POLICY IF EXISTS "Users can manage own appearance settings" ON appearance_settings;
CREATE POLICY "Users can manage own appearance settings" ON appearance_settings
    FOR ALL USING (auth.uid() = user_id);

-- Índice para performance
CREATE INDEX IF NOT EXISTS idx_appearance_settings_user_id ON appearance_settings(user_id);

-- Função para atualizar updated_at
CREATE OR REPLACE FUNCTION update_appearance_settings_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para updated_at
DROP TRIGGER IF EXISTS trigger_update_appearance_settings_updated_at ON appearance_settings;
CREATE TRIGGER trigger_update_appearance_settings_updated_at
    BEFORE UPDATE ON appearance_settings
    FOR EACH ROW
    EXECUTE FUNCTION update_appearance_settings_updated_at();

-- Função para fazer upsert nas configurações de aparência
CREATE OR REPLACE FUNCTION upsert_appearance_settings(
    p_user_id UUID,
    p_theme VARCHAR(20),
    p_font_size VARCHAR(20)
)
RETURNS VOID AS $$
BEGIN
    INSERT INTO appearance_settings (
        user_id,
        theme,
        font_size,
        created_at,
        updated_at
    ) VALUES (
        p_user_id,
        p_theme,
        p_font_size,
        NOW(),
        NOW()
    )
    ON CONFLICT (user_id) 
    DO UPDATE SET
        theme = EXCLUDED.theme,
        font_size = EXCLUDED.font_size,
        updated_at = NOW();
END;
$$ LANGUAGE plpgsql;

-- Comentários para documentação
COMMENT ON TABLE appearance_settings IS 'Configurações de aparência dos usuários';
COMMENT ON COLUMN appearance_settings.user_id IS 'ID do usuário';
COMMENT ON COLUMN appearance_settings.theme IS 'Tema da aplicação (light, dark, system)';
COMMENT ON COLUMN appearance_settings.font_size IS 'Tamanho da fonte (small, medium, large)';
COMMENT ON FUNCTION upsert_appearance_settings IS 'Função para inserir ou atualizar configurações de aparência';
