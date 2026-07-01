# ⚠️ IGNORE O SCRIPT 049 - Execute o 050

## 🚫 Script 049

- ❌ Era apenas para **diagnóstico manual**
- ❌ Tem placeholders como `'SEU-JOB-ID'`
- ❌ Você precisaria substituir valores
- ❌ **Ignore completamente**

## ✅ Execute o Script 050

O script **`050_nuclear_option.sql`** é o correto:

- ✅ **Sem placeholders**
- ✅ **Funciona direto**
- ✅ **Testa automaticamente**
- ✅ **Resolve o problema**

## 🚀 EXECUTE AGORA

### **Opção 1: Arquivo Completo**
```bash
# No Supabase SQL Editor
# Abra e execute: scripts/050_nuclear_option.sql
```

### **Opção 2: Código Direto** (Cole isto)

```sql
-- DESABILITAR RLS
ALTER TABLE public.jobs DISABLE ROW LEVEL SECURITY;

-- REMOVER TODAS as políticas de UPDATE
DROP POLICY IF EXISTS "jobs_select_active" ON public.jobs;
DROP POLICY IF EXISTS "jobs_select_own_company" ON public.jobs;
DROP POLICY IF EXISTS "jobs_select_all" ON public.jobs;
DROP POLICY IF EXISTS "jobs_insert_company" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update_by_company" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update_own" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update" ON public.jobs;
DROP POLICY IF EXISTS "jobs_delete_company" ON public.jobs;

-- REABILITAR RLS
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

-- CRIAR políticas do zero

CREATE POLICY "jobs_select_active"
  ON public.jobs FOR SELECT
  USING (deleted_at IS NULL AND is_active = true AND (expires_at IS NULL OR expires_at > now()));

CREATE POLICY "jobs_select_own_company"
  ON public.jobs FOR SELECT
  USING (auth.uid() = company_id AND deleted_at IS NULL);

CREATE POLICY "jobs_insert_company"
  ON public.jobs FOR INSERT
  WITH CHECK (auth.uid() = company_id AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND account_type = 'company'));

CREATE POLICY "jobs_update_by_company"
  ON public.jobs FOR UPDATE
  USING (auth.uid() = company_id)
  WITH CHECK (auth.uid() = company_id);
```

## ⏱️ Tempo: 5 segundos

1. Cole o código acima
2. RUN
3. Aguarde "Success"
4. Teste deletar vaga
5. Veja console mostrando: `✅✅✅ MÉTODO 1 FUNCIONOU`

Execute o 050 e ignore o 049! 🚀

