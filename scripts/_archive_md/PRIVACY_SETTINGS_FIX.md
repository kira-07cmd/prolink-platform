# Correção do Erro de Chave Duplicada - Configurações de Privacidade

## Problema Identificado
Erro: `duplicate key value violates unique constraint "privacy_settings_user_id_key"`

Este erro ocorre quando o Supabase tenta inserir um novo registro na tabela `privacy_settings`, mas já existe um registro para o mesmo `user_id`.

## Causa do Problema
O método `upsert()` do Supabase não estava funcionando corretamente com a constraint única `UNIQUE(user_id)`.

## Soluções Implementadas

### 1. Correção no Código
Modifiquei a lógica de salvamento para:
1. **Verificar se existe** um registro para o usuário
2. **Atualizar** se existir
3. **Inserir** se não existir

```typescript
// Verificar se já existe
const { data: existingData } = await supabase
  .from("privacy_settings")
  .select("id")
  .eq("user_id", user.id)
  .single()

if (existingData) {
  // Atualizar
  await supabase.from("privacy_settings").update(...).eq("user_id", user.id)
} else {
  // Inserir
  await supabase.from("privacy_settings").insert(...)
}
```

### 2. Scripts SQL de Correção

#### A. Funções de Upsert (Recomendado)
Execute `scripts/026_fix_upsert_constraints.sql`:
- Cria funções SQL para upsert adequado
- Usa `ON CONFLICT` para lidar com duplicatas
- Mais eficiente que a lógica JavaScript

#### B. Limpeza de Dados Duplicados (Se necessário)
Execute `scripts/027_cleanup_duplicate_settings.sql`:
- Remove registros duplicados
- Mantém apenas o mais recente por usuário
- **CUIDADO**: Execute apenas se houver duplicatas

### 3. Aplicação da Correção

#### Para Configurações de Privacidade:
1. Execute `scripts/025_create_privacy_settings.sql` (se não executou)
2. Execute `scripts/026_fix_upsert_constraints.sql`
3. Teste a funcionalidade em `/settings/privacy`

#### Para Configurações de Notificação:
1. Execute `scripts/024_simple_notification_settings.sql` (se não executou)
2. Execute `scripts/026_fix_upsert_constraints.sql`
3. Teste a funcionalidade em `/settings/notifications`

## Verificação da Correção

### 1. Teste Manual
1. Acesse `/settings/privacy`
2. Tente alternar qualquer switch
3. Verifique se não há mais erros
4. Confirme que as configurações são salvas

### 2. Verificação no Banco
```sql
-- Verificar configurações de privacidade
SELECT * FROM privacy_settings WHERE user_id = 'SEU_USER_ID';

-- Verificar configurações de notificação
SELECT * FROM notification_settings WHERE user_id = 'SEU_USER_ID';
```

### 3. Logs de Debug
Os logs no console do navegador devem mostrar:
- "Toggle clicado: [setting] Valor atual: [true/false]"
- "Novo valor: [true/false]"
- "Salvando configurações..."
- "Configurações salvas com sucesso!"

## Estrutura das Tabelas

### privacy_settings
```sql
CREATE TABLE privacy_settings (
    id UUID PRIMARY KEY,
    user_id UUID UNIQUE REFERENCES auth.users(id),
    public_profile BOOLEAN DEFAULT true,
    show_online_status BOOLEAN DEFAULT true,
    search_history BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

### notification_settings
```sql
CREATE TABLE notification_settings (
    id UUID PRIMARY KEY,
    user_id UUID UNIQUE REFERENCES auth.users(id),
    new_connections BOOLEAN DEFAULT true,
    messages BOOLEAN DEFAULT true,
    recommended_jobs BOOLEAN DEFAULT true,
    connection_updates BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

## Benefícios da Correção
- ✅ **Sem mais erros de chave duplicada**
- ✅ **Upsert funcional** (insert ou update automático)
- ✅ **Performance melhorada** com funções SQL
- ✅ **Dados consistentes** (sem duplicatas)
- ✅ **Logs detalhados** para debug

## Próximos Passos
1. Execute os scripts SQL na ordem correta
2. Teste ambas as páginas de configurações
3. Verifique se não há mais erros
4. Confirme que as configurações persistem após reload
