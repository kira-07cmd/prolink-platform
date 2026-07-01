-- =====================================================
-- Extraído de: TEST_DELETE.md
-- =====================================================
-- Execute este script no Supabase SQL Editor

ALTER TABLE public.jobs ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE;

SELECT policyname, cmd, qual, with_check
FROM pg_policies
WHERE tablename = 'jobs' AND cmd = 'UPDATE';

DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;
CREATE POLICY "jobs_update_company" ON public.jobs FOR UPDATE USING (auth.uid() = company_id) WITH CHECK (auth.uid() = company_id);

-- Substitua 'SEU-JOB-ID' pelo ID de uma vaga sua
UPDATE public.jobs 
SET deleted_at = timezone('utc'::text, now())
WHERE id = 'SEU-JOB-ID';

-- Verificar se funcionou
SELECT id, title, deleted_at 
FROM jobs 
WHERE id = 'SEU-JOB-ID';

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