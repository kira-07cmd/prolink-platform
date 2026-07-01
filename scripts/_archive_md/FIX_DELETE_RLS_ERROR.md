# Fix: Erro ao Deletar Vaga - RLS Policy

## 🐛 Erro

```
"code": "42501"
"message": "new row violates row-level security policy for table \"jobs\""
```

## 🔍 Causa

A política RLS de UPDATE tinha `WITH CHECK (deleted_at IS NULL)`, o que impedia marcar `deleted_at` com uma data (não-null).

### **Política Antiga (Incorreta):**
```sql
CREATE POLICY "jobs_update_company"
  ON public.jobs FOR UPDATE
  USING (auth.uid() = company_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = company_id AND deleted_at IS NULL);  ❌
```

Problema: `WITH CHECK` exige que `deleted_at` seja NULL após o UPDATE, mas o soft delete define `deleted_at = now()`.

## ✅ Solução

### **Política Corrigida:**
```sql
CREATE POLICY "jobs_update_company"
  ON public.jobs FOR UPDATE
  USING (auth.uid() = company_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = company_id);  ✅
```

Agora:
- `USING`: Só pode atualizar vagas ainda não deletadas
- `WITH CHECK`: Permite qualquer valor (inclusive marcar deleted_at)

## 🚀 Como Corrigir

### **Opção 1: Script Rápido** (Recomendado)

Execute o script `040_fix_delete_policy.sql` no Supabase:

```sql
-- Remover política antiga
DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;

-- Criar política corrigida
CREATE POLICY "jobs_update_company"
  ON public.jobs FOR UPDATE
  USING (auth.uid() = company_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = company_id);
```

### **Opção 2: Script Completo**

Execute o script `039_add_deleted_at_columns.sql` completo (já está corrigido).

## 📋 Passo a Passo

1. **Acesse Supabase Dashboard**
2. **Vá para SQL Editor**
3. **Cole o script `040_fix_delete_policy.sql`**
4. **Clique em RUN**
5. **Aguarde confirmação**
6. **Teste deletar uma vaga**

## 🧪 Como Testar

1. Faça login como empresa
2. Vá em "Gerenciar minhas Vagas"
3. Clique em "Deletar Vaga"
4. Digite "deletar" para confirmar
5. Vaga deve ser removida com sucesso
6. Toast de sucesso deve aparecer

## 🔍 Verificar no Banco

```sql
-- Ver vagas deletadas
SELECT id, title, is_active, deleted_at
FROM public.jobs
WHERE deleted_at IS NOT NULL;
```

## ✨ Após a Correção

Você poderá:
- ✅ Deletar vagas sem erros
- ✅ Soft delete funciona corretamente
- ✅ `deleted_at` é preenchido com timestamp
- ✅ Vaga some da listagem
- ✅ Dados preservados para auditoria

## 💡 Entendendo USING vs WITH CHECK

### **USING**
- Define quais registros podem ser ATUALIZADOS
- Avalia ANTES do UPDATE
- "Posso modificar este registro?"

### **WITH CHECK**
- Define quais valores são PERMITIDOS após UPDATE
- Avalia DEPOIS do UPDATE
- "O resultado do UPDATE é válido?"

### **Exemplo:**

```sql
-- ❌ Incorreto (impede soft delete)
WITH CHECK (deleted_at IS NULL)
-- Após UPDATE: deleted_at = '2025-10-12' ≠ NULL → ERRO!

-- ✅ Correto (permite soft delete)
WITH CHECK (auth.uid() = company_id)
-- Após UPDATE: company_id não muda → OK!
```

## 🎯 Resumo

O problema era que `WITH CHECK` verificava se `deleted_at IS NULL` APÓS o UPDATE, mas o soft delete define `deleted_at = now()`, violando a condição.

A solução remove essa verificação de `WITH CHECK`, mantendo apenas a verificação de propriedade (`auth.uid() = company_id`).

Execute o script e o problema estará resolvido! 🎉

