# Atualização da Tabela Experiences

## Problema Identificado
A tabela `experiences` já existe no banco de dados, mas está faltando alguns campos necessários para a funcionalidade implementada.

## Campos Faltando na Tabela Atual
- `industry` - Ramo de atuação da empresa
- `summary` - Resumo das responsabilidades (atualmente tem `description`)
- `skills` - Array de habilidades utilizadas

## Solução

### 1. Execute o Script de Atualização
Execute o script `scripts/058_update_experiences_table.sql` no Supabase SQL Editor.

### 2. O que o Script Faz
- ✅ **Adiciona coluna `industry`** se não existir
- ✅ **Renomeia `description` para `summary`** (mantém dados existentes)
- ✅ **Adiciona coluna `skills`** como array de texto
- ✅ **Cria índices** para otimizar consultas
- ✅ **Configura RLS** se não estiver habilitado
- ✅ **Cria políticas de segurança** se não existirem
- ✅ **Adiciona trigger** para updated_at

### 3. Verificação de Segurança
O script verifica a existência de cada elemento antes de criar, evitando erros de duplicação.

### 4. Estrutura Final da Tabela
Após a execução, a tabela terá:
```sql
- id (uuid, PK)
- user_id (uuid, FK)
- position (text)
- company_name (text)
- start_date (date)
- end_date (date)
- is_current (boolean)
- summary (text) -- renomeado de description
- location (text)
- industry (text) -- NOVO
- skills (text[]) -- NOVO
- created_at, updated_at (timestamps)
```

## Status: ✅ Pronto para Execução
Execute o script `058_update_experiences_table.sql` no Supabase SQL Editor.
