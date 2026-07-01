# Correção Completa: Tabelas Profiles e Jobs

## Problema Identificado
O erro `Could not find the 'company_name' column of 'jobs' in the schema cache` indica que a coluna `company_name` não existe na tabela `jobs` do banco de dados.

## Causa do Problema
Este erro ocorre quando:
1. A tabela `jobs` foi criada sem a coluna `company_name`
2. Os scripts de criação não foram executados completamente
3. Houve erro durante a execução dos scripts iniciais

## Solução Completa

### Passo 1: Executar Script de Correção da Tabela Profiles
Execute o script `scripts/033_simple_company_name_fix.sql` no Supabase SQL Editor:

1. **Acesse o Supabase Dashboard**
2. **Vá para SQL Editor**
3. **Cole o conteúdo de `scripts/033_simple_company_name_fix.sql`**
4. **Execute o script**

### Passo 2: Executar Script de Correção da Tabela Jobs
Execute o script `scripts/034_fix_jobs_table.sql` no Supabase SQL Editor:

1. **Acesse o Supabase Dashboard**
2. **Vá para SQL Editor**
3. **Cole o conteúdo de `scripts/034_fix_jobs_table.sql`**
4. **Execute o script**

### Passo 3: Verificar as Correções
Execute este script para verificar se tudo foi corrigido:

```sql
-- Verificar tabela profiles
SELECT 
    'profiles' as tabela,
    column_name, 
    data_type
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND table_schema = 'public'
AND column_name IN ('company_name', 'full_name', 'account_type', 'avatar_url')
ORDER BY column_name;

-- Verificar tabela jobs
SELECT 
    'jobs' as tabela,
    column_name, 
    data_type
FROM information_schema.columns 
WHERE table_name = 'jobs' 
AND table_schema = 'public'
AND column_name IN ('company_name', 'company_id', 'title', 'description')
ORDER BY column_name;
```

## O que os Scripts Fazem

### Script 033 (Profiles):
- ✅ Adiciona coluna `company_name` se não existir
- ✅ Adiciona todas as outras colunas necessárias
- ✅ Configura constraints e índices
- ✅ Configura RLS e políticas

### Script 034 (Jobs):
- ✅ Adiciona coluna `company_name` se não existir
- ✅ Adiciona todas as outras colunas necessárias
- ✅ Configura foreign keys e constraints
- ✅ Configura RLS e políticas
- ✅ Cria índices para performance

## Teste de Funcionamento

Após executar ambos os scripts, teste:

1. **Criação de perfil empresarial**:
   - Registre uma conta como empresa
   - Verifique se o `company_name` é salvo

2. **Criação de vaga**:
   - Acesse a página de vagas
   - Clique em "Criar Nova Vaga"
   - Preencha os dados e salve
   - Verifique se não há mais erros

3. **Busca no cabeçalho**:
   - Digite qualquer termo no campo de busca
   - Verifique se retorna resultados

## Estrutura Esperada das Tabelas

### Tabela `profiles` deve ter:
- `id` (uuid, primary key)
- `email` (text)
- `account_type` (text)
- `full_name` (text)
- `company_name` (text)
- `avatar_url` (text)
- `bio` (text)
- `location` (text)
- E outras colunas...

### Tabela `jobs` deve ter:
- `id` (uuid, primary key)
- `company_id` (uuid, foreign key)
- `company_name` (text)
- `title` (text)
- `description` (text)
- `location` (text)
- `contract_type` (text)
- `experience_level` (text)
- `modality` (text)
- `salary_min` (integer)
- `salary_max` (integer)
- `skills` (text[])
- `requirements` (text)
- `benefits` (text)
- `is_active` (boolean)
- E outras colunas...

## Logs de Verificação

Os scripts irão mostrar mensagens como:
- `Tabela profiles encontrada.`
- `Coluna company_name adicionada com sucesso.`
- `Constraint account_type adicionada.`
- `Política profiles_select_all criada.`
- `Tabela profiles verificada com sucesso!`

E para a tabela jobs:
- `Tabela jobs encontrada.`
- `Coluna company_name adicionada à tabela jobs.`
- `Foreign key constraint adicionada.`
- `Política jobs_insert_company criada.`
- `Tabela jobs verificada com sucesso!`

## Próximos Passos

Após corrigir ambas as tabelas:

1. **Teste todas as funcionalidades**:
   - Criação de perfis (pessoal e empresarial)
   - Criação de vagas
   - Busca no cabeçalho
   - Visualização de perfis

2. **Execute outros scripts pendentes** se necessário

3. **Configure storage** para upload de imagens

## Resolução de Problemas

### Se ainda houver erros:
1. **Verifique os logs** do Supabase Dashboard
2. **Execute os scripts novamente** (são seguros para re-execução)
3. **Verifique as permissões** do usuário no Supabase
4. **Teste com um usuário administrador**

### Se a criação de vagas ainda falhar:
1. **Verifique se o perfil é do tipo 'company'**
2. **Verifique se o `company_name` está preenchido**
3. **Verifique os logs do console** do navegador

## Contato

Se o problema persistir:
- Verifique os logs do Supabase Dashboard
- Console do navegador para erros JavaScript
- Network tab para requisições falhando
- Execute os scripts de teste para diagnóstico
