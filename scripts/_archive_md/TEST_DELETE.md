# 🧪 TESTE: Descobrir Por Que deleted_at Não Funciona

## 🔍 Passo a Passo de Diagnóstico

### **1. Verificar se a Coluna Existe**

Cole no Supabase SQL Editor:

```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'jobs' 
AND column_name = 'deleted_at';
```

**Resultado Esperado:**
```
column_name: deleted_at
data_type: timestamp with time zone
```

**Se retornar (0 rows):**
→ A coluna NÃO existe! Execute:
```sql
ALTER TABLE public.jobs ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE;
```

---

### **2. Verificar Política de UPDATE**

Cole no Supabase:

```sql
SELECT policyname, cmd, qual, with_check
FROM pg_policies
WHERE tablename = 'jobs' AND cmd = 'UPDATE';
```

**Resultado Esperado:**
```
policyname: jobs_update_company
qual: (auth.uid() = company_id)
with_check: (auth.uid() = company_id)
```

**Se `with_check` tiver `deleted_at IS NULL`:**
→ Essa é a causa! Execute:
```sql
DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;
CREATE POLICY "jobs_update_company" ON public.jobs FOR UPDATE USING (auth.uid() = company_id) WITH CHECK (auth.uid() = company_id);
```

---

### **3. Testar UPDATE Direto no Banco**

Cole no Supabase (substitua o ID):

```sql
-- Substitua 'SEU-JOB-ID' pelo ID de uma vaga sua
UPDATE public.jobs 
SET deleted_at = timezone('utc'::text, now())
WHERE id = 'SEU-JOB-ID';

-- Verificar se funcionou
SELECT id, title, deleted_at 
FROM jobs 
WHERE id = 'SEU-JOB-ID';
```

**Se funcionar:**
→ O problema é nas políticas RLS

**Se NÃO funcionar:**
→ O problema é na estrutura da tabela

---

### **4. Ver Logs do Console**

Quando tentar deletar pela aplicação:

1. Abra F12
2. Vá em Console
3. Procure por:

```
❌❌❌ ERRO DETECTADO NO MÉTODO 1 ❌❌❌
Código do erro: [QUAL CÓDIGO?]
Mensagem: [QUAL MENSAGEM?]
```

**Me envie esse código e mensagem!**

---

## 🎯 Solução Rápida (Funciona 99%)

Execute TUDO de uma vez no Supabase:

```sql
-- 1. Adicionar coluna
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

-- 2. Índice
CREATE INDEX IF NOT EXISTS jobs_deleted_at_idx ON public.jobs(deleted_at);

-- 3. Limpar políticas
DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update_own" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update" ON public.jobs;

-- 4. Recriar política correta
CREATE POLICY "jobs_update_company" ON public.jobs 
FOR UPDATE 
USING (auth.uid() = company_id) 
WITH CHECK (auth.uid() = company_id);

-- 5. Testar imediatamente
UPDATE public.jobs 
SET deleted_at = timezone('utc'::text, now())
WHERE id = (SELECT id FROM public.jobs WHERE deleted_at IS NULL LIMIT 1)
RETURNING id, title, deleted_at;

-- Se retornar uma linha com deleted_at preenchido = FUNCIONOU! ✅
```

---

## 📞 Me Envie

Para eu ajudar melhor, preciso saber:

1. ✅ Resultado do teste 1 (coluna existe?)
2. ✅ Resultado do teste 2 (políticas corretas?)
3. ✅ Logs do console quando deleta (erro exato)
4. ✅ Confirmação se executou algum script SQL

---

## 💡 Enquanto Isso...

O sistema está funcionando com fallback (`is_active = false`). 

Não é ideal, mas funciona:
- Vaga é removida ✅
- Dados preservados ✅
- Pode ser "reativada" ✅

Execute os scripts SQL para ter o comportamento correto com `deleted_at`!

