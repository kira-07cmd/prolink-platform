# Fix: Erro ao Deletar Vaga

## 🐛 Problema Identificado

O erro ao deletar vaga ocorre devido às políticas RLS (Row Level Security) do Supabase. A política de SELECT estava impedindo a atualização do campo `is_active` para `false`.

## 🔧 Solução

Execute o script SQL abaixo no Supabase Dashboard (SQL Editor):

### Script: `036_fix_jobs_update_policy.sql`

```sql
-- Corrigir política de UPDATE para permitir soft delete
-- A política de SELECT estava impedindo o UPDATE de is_active para false

-- Remover política antiga de SELECT
DROP POLICY IF EXISTS "jobs_select_active" ON public.jobs;

-- Criar nova política de SELECT que permite visualizar vagas ativas
CREATE POLICY "jobs_select_active"
  ON public.jobs FOR SELECT
  USING (is_active = true);

-- Remover política antiga de UPDATE
DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;

-- Criar nova política de UPDATE que permite a empresa atualizar suas próprias vagas
-- Mesmo que is_active seja false (para permitir soft delete)
CREATE POLICY "jobs_update_company"
  ON public.jobs FOR UPDATE
  USING (auth.uid() = company_id)
  WITH CHECK (auth.uid() = company_id);

-- Adicionar política para empresa visualizar todas suas vagas (ativas e inativas)
DROP POLICY IF EXISTS "jobs_select_own_company" ON public.jobs;
CREATE POLICY "jobs_select_own_company"
  ON public.jobs FOR SELECT
  USING (auth.uid() = company_id);
```

## 📋 Passos para Executar

1. Acesse o **Supabase Dashboard**
2. Vá para **SQL Editor**
3. Cole o conteúdo do script `scripts/036_fix_jobs_update_policy.sql`
4. Clique em **Run** para executar
5. Verifique se as políticas foram criadas com sucesso

## ✅ O que foi Corrigido

### Antes:
- ❌ Política de UPDATE não tinha `WITH CHECK`
- ❌ Empresa não conseguia atualizar `is_active` para `false`
- ❌ Soft delete falhava

### Depois:
- ✅ Política de UPDATE com `USING` e `WITH CHECK`
- ✅ Empresa pode atualizar suas próprias vagas
- ✅ Soft delete funciona corretamente
- ✅ Empresa pode visualizar todas suas vagas (ativas e inativas)

## 🔍 Debug Adicionado

O código agora inclui logs detalhados no console para facilitar debug:

- 🗑️ Iniciando soft delete
- 👤 User ID
- 📊 Resultado do update
- ✅ Vaga deletada com sucesso
- ❌ Erros detalhados

## 🧪 Como Testar

1. Execute o script SQL
2. Faça login com uma conta empresarial
3. Crie uma vaga
4. Tente deletar a vaga
5. Abra o Console do navegador (F12) para ver os logs
6. Verifique se a vaga foi removida da listagem

## 📊 Políticas RLS Finais

Após executar o script, a tabela `jobs` terá as seguintes políticas:

1. **jobs_select_active**: Todos podem ver vagas ativas
2. **jobs_select_own_company**: Empresa vê todas suas vagas (ativas e inativas)
3. **jobs_insert_company**: Apenas empresas podem criar vagas
4. **jobs_update_company**: Empresa pode atualizar suas próprias vagas
5. **jobs_delete_company**: Empresa pode deletar suas próprias vagas (física)

## 💡 Nota Importante

O sistema usa **soft delete**, ou seja:
- A vaga não é deletada fisicamente do banco
- Apenas o campo `is_active` é marcado como `false`
- Os dados permanecem no banco para fins de histórico
- A vaga não aparece mais na listagem pública

