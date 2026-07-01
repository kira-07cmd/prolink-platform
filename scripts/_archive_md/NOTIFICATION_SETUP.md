# Configuração de Notificações - ProLink Social

## Problema Identificado
As configurações de notificação estão apresentando erros ao tentar modificar os valores dos switches.

## Solução

### 1. Executar Script SQL
Execute o script `scripts/024_simple_notification_settings.sql` no Supabase SQL Editor:

1. Acesse o Supabase Dashboard
2. Vá para SQL Editor
3. Cole o conteúdo do arquivo `scripts/024_simple_notification_settings.sql`
4. Execute o script

### 2. Verificar Tabela
Após executar o script, verifique se a tabela `notification_settings` foi criada:

```sql
SELECT * FROM notification_settings;
```

### 3. Testar Funcionalidade
1. Acesse `/settings/notifications`
2. Tente alternar os switches
3. Verifique o console do navegador para logs de debug
4. Verifique se as configurações são salvas no banco

## Estrutura da Tabela
```sql
CREATE TABLE notification_settings (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    new_connections BOOLEAN DEFAULT true,
    messages BOOLEAN DEFAULT true,
    recommended_jobs BOOLEAN DEFAULT true,
    connection_updates BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id)
);
```

## Estados dos Switches
- **Novas conexões**: ON (true)
- **Mensagens**: ON (true)  
- **Vagas recomendadas**: ON (true)
- **Atualizações de conexões**: OFF (false)

## Debug
Os logs de debug foram adicionados para identificar problemas:
- Console.log no toggle
- Console.log no salvamento
- Tratamento de erros melhorado
- Estados visuais corrigidos

## CSS Corrigido
Os estilos do Switch foram corrigidos para funcionar corretamente no tema escuro:
- Switch OFF: Cinza (#374151)
- Switch ON: Roxo (#8B5CF6)
- Thumb: Branco com bordas adequadas
