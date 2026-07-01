-- Criar tabela de configurações de notificação
CREATE TABLE IF NOT EXISTS notification_settings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    new_connections BOOLEAN DEFAULT true,
    messages BOOLEAN DEFAULT true,
    recommended_jobs BOOLEAN DEFAULT true,
    connection_updates BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Habilitar RLS
ALTER TABLE notification_settings ENABLE ROW LEVEL SECURITY;

-- Política para usuários poderem ver apenas suas próprias configurações
CREATE POLICY "Users can view own notification settings" ON notification_settings
    FOR SELECT USING (auth.uid() = user_id);

-- Política para usuários poderem inserir suas próprias configurações
CREATE POLICY "Users can insert own notification settings" ON notification_settings
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Política para usuários poderem atualizar suas próprias configurações
CREATE POLICY "Users can update own notification settings" ON notification_settings
    FOR UPDATE USING (auth.uid() = user_id);

-- Política para usuários poderem deletar suas próprias configurações
CREATE POLICY "Users can delete own notification settings" ON notification_settings
    FOR DELETE USING (auth.uid() = user_id);

-- Criar índice para melhor performance
CREATE INDEX IF NOT EXISTS idx_notification_settings_user_id ON notification_settings(user_id);

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_notification_settings_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para atualizar updated_at automaticamente
CREATE TRIGGER trigger_update_notification_settings_updated_at
    BEFORE UPDATE ON notification_settings
    FOR EACH ROW
    EXECUTE FUNCTION update_notification_settings_updated_at();

-- Comentários para documentação
COMMENT ON TABLE notification_settings IS 'Configurações de notificação dos usuários';
COMMENT ON COLUMN notification_settings.user_id IS 'ID do usuário';
COMMENT ON COLUMN notification_settings.new_connections IS 'Notificações de novas conexões';
COMMENT ON COLUMN notification_settings.messages IS 'Notificações de mensagens';
COMMENT ON COLUMN notification_settings.recommended_jobs IS 'Notificações de vagas recomendadas';
COMMENT ON COLUMN notification_settings.connection_updates IS 'Notificações de atualizações de conexões';
