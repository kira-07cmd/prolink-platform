# Correção do Erro: Coluna "company_name" não existe

## Problema Identificado
O erro `ERROR: 42703: column "company_name" does not exist` indica que a coluna `company_name` não existe na tabela `profiles` do banco de dados, mesmo que ela deveria existir segundo o schema do projeto.

## Causa do Problema
Este erro geralmente ocorre quando:
1. Os scripts de criação do banco não foram executados completamente
2. A tabela `profiles` foi criada sem todas as colunas necessárias
3. Houve erro durante a execução dos scripts iniciais

## Solução

### Passo 1: Executar Script de Correção
Execute o script `scripts/031_fix_company_name_column.sql` no Supabase SQL Editor:

1. **Acesse o Supabase Dashboard**
   - Vá para [supabase.com](https://supabase.com)
   - Faça login na sua conta
   - Selecione o projeto ProLink Social

2. **Abra o SQL Editor**
   - No menu lateral, clique em "SQL Editor"
   - Clique em "New query"

3. **Execute o Script de Correção**
   - Copie todo o conteúdo do arquivo `scripts/031_fix_company_name_column.sql`
   - Cole no editor SQL
   - Clique em "Run" para executar

### Passo 2: Verificar a Estrutura da Tabela
Após executar o script, verifique se a tabela foi corrigida:

```sql
-- Verificar estrutura da tabela profiles
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND table_schema = 'public'
ORDER BY ordinal_position;
```

### Passo 3: Testar a Aplicação
Após executar o script:

1. **Reinicie a aplicação** (se estiver rodando)
2. **Teste a funcionalidade de busca** no cabeçalho do feed
3. **Teste a criação de perfis** (pessoal e empresarial)
4. **Verifique se não há mais erros** no console do navegador

## O que o Script Faz

O script `031_fix_company_name_column.sql` irá:

1. **Verificar se a tabela `profiles` existe**
2. **Adicionar a coluna `company_name`** se não existir
3. **Adicionar todas as outras colunas necessárias** se estiverem ausentes:
   - `full_name`
   - `account_type`
   - `avatar_url`
   - `bio`
   - `location`
   - `website_url`
   - `linkedin_url`
   - `github_url`
   - `cnpj`
   - `business_area`
   - `company_description`
   - `interests`
   - `banner_url`
   - `created_at`
   - `updated_at`

4. **Adicionar constraints necessárias**
5. **Criar índices para performance**
6. **Configurar Row Level Security (RLS)**
7. **Criar políticas de segurança**

## Verificação Pós-Execução

### 1. Verificar Colunas Existentes
```sql
SELECT column_name 
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND table_schema = 'public'
ORDER BY column_name;
```

### 2. Verificar RLS
```sql
SELECT relname, relrowsecurity 
FROM pg_class 
WHERE relname = 'profiles';
```

### 3. Verificar Políticas
```sql
SELECT policyname, cmd, qual 
FROM pg_policies 
WHERE tablename = 'profiles';
```

## Possíveis Problemas e Soluções

### Problema: "Permission denied"
**Solução**: Certifique-se de estar logado como administrador do projeto no Supabase

### Problema: "Table does not exist"
**Solução**: Execute primeiro o script `000_COMPLETE_SETUP_FINAL.sql`

### Problema: "Column already exists"
**Solução**: O script é seguro e não causará erro se a coluna já existir

## Teste de Funcionamento

Após executar o script, teste estas funcionalidades:

1. **Busca no cabeçalho**: Digite qualquer termo no campo de busca
2. **Criação de perfil empresarial**: Registre uma conta como empresa
3. **Criação de perfil pessoal**: Registre uma conta pessoal
4. **Visualização de perfis**: Acesse a página de perfil de outros usuários

## Logs de Verificação

O script irá mostrar mensagens como:
- `Tabela profiles encontrada.`
- `Coluna company_name adicionada com sucesso.`
- `Política profiles_select_all criada.`
- `Tabela profiles verificada com sucesso!`

## Próximos Passos

Após corrigir o problema:

1. **Execute todos os scripts pendentes** na ordem numérica
2. **Configure as variáveis de ambiente** se necessário
3. **Teste todas as funcionalidades** da aplicação
4. **Configure o storage** para upload de imagens (se necessário)

## Contato

Se o problema persistir após executar o script, verifique:
- Logs do Supabase Dashboard
- Console do navegador para erros JavaScript
- Network tab para requisições falhando
