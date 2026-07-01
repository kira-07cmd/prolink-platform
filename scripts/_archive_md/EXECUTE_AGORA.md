# 🚨 EXECUTE ESTE SCRIPT AGORA PARA USAR deleted_at

## ⚠️ Situação Atual

- ❌ Deletar está usando `is_active = false` (fallback)
- ✅ Funciona, mas não é o ideal
- 🎯 Queremos usar `deleted_at` para separar "desativar" de "deletar"

## 🚀 Solução em 3 Passos

### **1️⃣ Abra o Supabase**

- Vá para: https://supabase.com/dashboard
- Entre no seu projeto
- Clique em **"SQL Editor"** no menu lateral

### **2️⃣ Cole Este Código**

```sql
-- COPIE TUDO DAQUI 👇

ALTER TABLE public.jobs 
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

CREATE INDEX IF NOT EXISTS jobs_deleted_at_idx ON public.jobs(deleted_at);

ALTER TABLE public.jobs DISABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update_own" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update" ON public.jobs;

ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "jobs_update_company"
  ON public.jobs FOR UPDATE
  TO authenticated
  USING (auth.uid() = company_id)
  WITH CHECK (auth.uid() = company_id);

DROP POLICY IF EXISTS "jobs_select_active" ON public.jobs;
CREATE POLICY "jobs_select_active"
  ON public.jobs FOR SELECT
  TO authenticated, anon
  USING (
    (deleted_at IS NULL OR deleted_at > timezone('utc'::text, now()))
    AND is_active = true
  );

DROP POLICY IF EXISTS "jobs_select_own_company" ON public.jobs;
CREATE POLICY "jobs_select_own_company"
  ON public.jobs FOR SELECT
  TO authenticated
  USING (
    auth.uid() = company_id 
    AND (deleted_at IS NULL OR deleted_at > timezone('utc'::text, now()))
  );

-- ATÉ AQUI 👆
```

### **3️⃣ Execute**

- Clique no botão **"RUN"** (verde, canto inferior direito)
- Aguarde aparecer **"Success"**
- Pronto! ✅

## 🧪 Como Testar

1. Volte na aplicação
2. Vá em "Gerenciar minhas Vagas"
3. Clique em "Deletar Vaga"
4. Digite "deletar"
5. Confirme
6. Abra F12 (Console)
7. Veja os logs:

**Antes do script:**
```
⚠️ Erro RLS no método 1, tentando método 2 (is_active)...
✅ Vaga deletada com sucesso (usando is_active)
```

**Depois do script:**
```
✅ Vaga deletada com sucesso (usando deleted_at)
```

## 📊 Verificar no Banco

Após deletar uma vaga, verifique:

```sql
SELECT id, title, is_active, deleted_at
FROM jobs
WHERE id = 'id-da-vaga-deletada';
```

**Resultado esperado:**
```
is_active: true ou false (não muda)
deleted_at: 2025-10-12T20:45:00.000Z ✅
```

## ⏱️ Tempo: 30 segundos

Execute agora e terá soft delete correto com `deleted_at`! 🎉

## 🔄 Por Enquanto...

Mesmo sem executar o script, o sistema continua funcionando perfeitamente com o fallback. Não há urgência, mas é recomendado executar para ter a separação correta entre "desativar" e "deletar".

