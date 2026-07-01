# Guia de Correção: Erro ao Deletar Vaga

## 🎯 Objetivo
Corrigir o erro RLS ao tentar deletar vagas e implementar soft delete corretamente.

## 📋 Passo a Passo

### **Passo 1: Diagnóstico** (Opcional mas Recomendado)

Execute o script de diagnóstico para ver o estado atual:

```bash
# No Supabase Dashboard > SQL Editor
# Execute: scripts/042_diagnose_jobs_table.sql
```

Isso mostrará:
- ✅ Todas as colunas da tabela jobs
- ✅ Todas as políticas RLS
- ✅ Se deleted_at existe ou não
- ✅ Contagem de vagas por status

### **Passo 2: Adicionar Coluna deleted_at**

Se a coluna **NÃO existe**, execute:

```bash
# Execute: scripts/039_add_deleted_at_columns.sql
```

Se a coluna **JÁ existe**, pule para o Passo 3.

### **Passo 3: Corrigir Política de UPDATE**

Execute o script de correção:

```bash
# Execute: scripts/041_fix_delete_policy_v2.sql
```

Este script:
- Remove políticas antigas de UPDATE
- Cria política SEM restrição de deleted_at no WITH CHECK
- Testa automaticamente se funciona
- Exibe confirmação

### **Passo 4: Verificar Políticas**

Após executar os scripts, verifique se a política está correta:

```sql
SELECT 
  policyname, 
  pg_get_expr(qual, 'public.jobs'::regclass) as using_expression,
  pg_get_expr(with_check, 'public.jobs'::regclass) as with_check_expression
FROM pg_policies
WHERE tablename = 'jobs' AND policyname = 'jobs_update_company';
```

Resultado esperado:
- **USING**: `((auth.uid() = company_id) AND (deleted_at IS NULL))`
- **WITH CHECK**: `(auth.uid() = company_id)` ← SEM deleted_at IS NULL

### **Passo 5: Testar na Aplicação**

1. Faça login como empresa
2. Vá em "Gerenciar minhas Vagas"
3. Clique em "Deletar Vaga"
4. Digite "deletar"
5. Confirme
6. Deve funcionar sem erros ✅

## 🔍 Troubleshooting

### **Erro persiste após executar scripts**

Execute manualmente apenas a correção da política:

```sql
-- Copie e cole EXATAMENTE isto:

DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;

CREATE POLICY "jobs_update_company"
  ON public.jobs FOR UPDATE
  USING (auth.uid() = company_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = company_id);
```

### **Coluna deleted_at não existe**

Execute primeiro:

```sql
ALTER TABLE public.jobs 
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;

CREATE INDEX IF NOT EXISTS jobs_deleted_at_idx ON public.jobs(deleted_at);
```

### **Política não atualiza**

Verifique se você tem permissões de admin no Supabase. Caso contrário, peça ao administrador para executar os scripts.

## 📊 Ordem de Execução

Se começando do zero:

1. ✅ `042_diagnose_jobs_table.sql` - Ver estado atual
2. ✅ `039_add_deleted_at_columns.sql` - Adicionar coluna
3. ✅ `041_fix_delete_policy_v2.sql` - Corrigir política
4. ✅ Testar na aplicação

Se coluna já existe:

1. ✅ `041_fix_delete_policy_v2.sql` - Corrigir política
2. ✅ Testar na aplicação

## ✨ Resultado Esperado

Após executar os scripts:

- ✅ Coluna `deleted_at` existe
- ✅ Política permite marcar deleted_at
- ✅ Deletar vaga funciona sem erros
- ✅ Soft delete preserva dados
- ✅ Desativar/Reativar independente de deletar

## 🎯 Diferença Entre Ações

| Ação | Campo Alterado | Reversível | Aparece em |
|------|----------------|------------|------------|
| **Desativar** | is_active = false | ✅ Sim | Minhas vagas |
| **Reativar** | is_active = true | - | Todas as vagas |
| **Deletar** | deleted_at = now() | ❌ Não* | Nenhum lugar |

*Apenas admin pode restaurar via SQL direto

## 📞 Se Nada Funcionar

Se após executar todos os scripts o erro persistir:

1. Verifique os logs do Supabase
2. Confirme que você está logado com a conta certa
3. Verifique se a vaga realmente pertence a você
4. Abra o console do navegador (F12) para ver logs detalhados
5. Envie prints dos erros para análise

## 🎉 Sucesso!

Quando funcionar, você verá:
- Toast: "Vaga removida com sucesso!"
- Vaga desaparece da listagem
- Console mostra: "✅ Vaga deletada com sucesso"

