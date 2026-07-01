# ⚠️ EXECUTAR AGORA - Criar Função soft_delete_job

## 🔴 PROBLEMA
A função `soft_delete_job` não existe no banco de dados, causando erro ao tentar deletar vagas.

## ✅ SOLUÇÃO
Execute o SQL abaixo no Supabase SQL Editor:

```sql
-- Criar função PostgreSQL para soft delete que bypassa RLS
-- Esta função executa com privilégios do owner (SECURITY DEFINER)

-- Passo 1: Garantir que deleted_at existe
ALTER TABLE public.jobs 
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS jobs_deleted_at_idx ON public.jobs(deleted_at);

-- Passo 2: Criar função que faz soft delete
CREATE OR REPLACE FUNCTION soft_delete_job(
  job_id UUID,
  user_id UUID
)
RETURNS TABLE(
  id UUID,
  title TEXT,
  deleted_at TIMESTAMPTZ,
  is_active BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER -- Executa com privilégios do owner, bypassa RLS
SET search_path = public
AS $$
BEGIN
  -- Verificar se o usuário é dono da vaga
  IF NOT EXISTS (
    SELECT 1 FROM public.jobs 
    WHERE jobs.id = job_id 
    AND jobs.company_id = user_id
  ) THEN
    RAISE EXCEPTION 'Você não tem permissão para deletar esta vaga';
  END IF;

  -- Fazer soft delete (apenas deleted_at, não mexe em is_active)
  RETURN QUERY
  UPDATE public.jobs
  SET deleted_at = timezone('utc'::text, now()),
      updated_at = timezone('utc'::text, now())
  WHERE jobs.id = job_id
    AND jobs.company_id = user_id
    AND jobs.deleted_at IS NULL
  RETURNING 
    jobs.id,
    jobs.title,
    jobs.deleted_at,
    jobs.is_active;
END;
$$;

-- Passo 3: Dar permissão para usuários autenticados executarem a função
GRANT EXECUTE ON FUNCTION soft_delete_job(UUID, UUID) TO authenticated;

-- Passo 4: Atualizar políticas de SELECT para considerar deleted_at
DROP POLICY IF EXISTS "jobs_select_active" ON public.jobs;
CREATE POLICY "jobs_select_active"
  ON public.jobs FOR SELECT
  USING (deleted_at IS NULL AND is_active = true);

DROP POLICY IF EXISTS "jobs_select_own_company" ON public.jobs;
CREATE POLICY "jobs_select_own_company"
  ON public.jobs FOR SELECT
  USING (auth.uid() = company_id AND deleted_at IS NULL);

-- Mensagem final
SELECT '🎉 Função soft_delete_job criada com sucesso!' as resultado;
```

## 📝 COMO EXECUTAR

1. Acesse o **Supabase Dashboard**
2. Vá em **SQL Editor** (ícone de banco de dados na barra lateral)
3. Clique em **New Query**
4. Cole o SQL acima
5. Clique em **Run** ou pressione `Ctrl + Enter`

## ✅ VERIFICAÇÃO

Após executar, você deverá ver a mensagem:
```
🎉 Função soft_delete_job criada com sucesso!
```

Depois disso, tente deletar uma vaga novamente. O erro deverá desaparecer!

## 🔍 O QUE FOI CRIADO

1. **Coluna `deleted_at`** - Para soft delete de vagas
2. **Função `soft_delete_job()`** - Deleta vagas de forma segura
3. **Políticas RLS atualizadas** - Esconde vagas deletadas automaticamente

## 💡 COMO FUNCIONA

- Quando você deleta uma vaga, ela não é removida do banco
- Apenas marca `deleted_at` com a data/hora atual
- As políticas RLS escondem vagas com `deleted_at` preenchido
- Isso permite recuperar vagas deletadas se necessário

