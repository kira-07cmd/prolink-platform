# Correção: Login após Confirmação de Email

## 🔴 Problema Identificado

Após confirmar a inscrição pelo email, quando o usuário tenta fazer login, ele é redirecionado para `/auth/register` ao invés de acessar o sistema.

## 🔍 Causa Raiz

O problema ocorre no arquivo `/app/home/page.tsx` (linhas 24-26):

```typescript
if (!profile) {
  redirect("/auth/register")
}
```

Quando o usuário faz login, o sistema verifica se existe um perfil na tabela `profiles`. Se não existir, redireciona para a página de registro.

O trigger que deveria criar automaticamente o perfil (`handle_new_user()`) tinha dois problemas:

1. **Account Type Fixo**: Estava criando todos os perfis com `account_type = 'personal'` hardcoded, ignorando o tipo de conta escolhido pelo usuário
2. **Campos Incorretos**: Não estava populando corretamente os campos `full_name` (contas pessoais) e `company_name` (contas empresariais)

## ✅ Solução

### Passo 1: Corrigir o Trigger

Execute o script `FIX_PROFILE_TRIGGER.sql` no **Supabase SQL Editor**:

1. Acesse seu projeto no Supabase
2. Vá em **SQL Editor**
3. Abra o arquivo `FIX_PROFILE_TRIGGER.sql`
4. Clique em **Run**

Este script:
- Remove o trigger antigo
- Cria um novo trigger corrigido que:
  - Pega o `account_type` dos metadados do usuário
  - Preenche `full_name` para contas pessoais
  - Preenche `company_name` para contas empresariais
  - Usa `ON CONFLICT DO UPDATE` para garantir que o perfil seja atualizado se já existir

### Passo 2: Corrigir Usuários Existentes

Se já existem usuários que confirmaram o email mas não têm perfil, execute o script `FIX_EXISTING_USERS.sql`:

1. No **Supabase SQL Editor**
2. Abra o arquivo `FIX_EXISTING_USERS.sql`
3. Clique em **Run**

Este script:
- Lista todos os usuários confirmados sem perfil
- Cria perfis para esses usuários
- Mostra estatísticas dos perfis criados

## 🧪 Como Testar

### Para Novos Usuários:

1. Acesse `http://localhost:3000/auth/account-type`
2. Escolha um tipo de conta (Pessoal ou Empresa)
3. Preencha o formulário de registro
4. Confirme o email clicando no link recebido
5. Faça login em `http://localhost:3000/auth/login`
6. ✅ Você deve ser redirecionado para `/home` com sucesso

### Para Usuários Existentes:

1. Após executar os scripts de correção
2. Tente fazer login com uma conta que estava com problema
3. ✅ Agora deve funcionar normalmente

## 📋 Verificação Manual

Para verificar se o trigger está funcionando:

```sql
-- Verificar se o trigger existe
SELECT 
  tgname AS trigger_name,
  proname AS function_name,
  tgenabled AS enabled
FROM pg_trigger t
JOIN pg_proc p ON t.tgfoid = p.oid
WHERE tgname = 'on_auth_user_created';

-- Verificar perfis criados
SELECT 
  id,
  email,
  account_type,
  full_name,
  company_name,
  created_at
FROM public.profiles
ORDER BY created_at DESC
LIMIT 10;

-- Verificar se há usuários sem perfil
SELECT 
  u.id,
  u.email,
  u.email_confirmed_at,
  p.id as profile_id
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.id
WHERE p.id IS NULL
  AND u.email_confirmed_at IS NOT NULL;
```

## 🔐 Segurança

O trigger usa `SECURITY DEFINER` para ter permissões suficientes para inserir na tabela `profiles`, mesmo com RLS (Row Level Security) habilitado.

## 📝 Observações

- O trigger é executado **automaticamente** sempre que um novo usuário é criado no `auth.users`
- Não é necessário alterar código do frontend
- A correção é retroativa para usuários existentes (via script `FIX_EXISTING_USERS.sql`)
- O `emailRedirectTo` no registro está configurado para redirecionar para `/home` após confirmação

## ⚠️ Importante

Execute os scripts na ordem:
1. **Primeiro**: `FIX_PROFILE_TRIGGER.sql` (corrige o trigger)
2. **Depois**: `FIX_EXISTING_USERS.sql` (corrige usuários existentes)

## 🎯 Resultado Esperado

Após aplicar as correções:
- ✅ Novos usuários terão perfil criado automaticamente na confirmação
- ✅ Perfil será criado com o `account_type` correto (personal ou company)
- ✅ Campos `full_name` e `company_name` serão preenchidos corretamente
- ✅ Login funcionará normalmente após confirmação de email
- ✅ Redirecionamento para `/home` ocorrerá sem problemas

