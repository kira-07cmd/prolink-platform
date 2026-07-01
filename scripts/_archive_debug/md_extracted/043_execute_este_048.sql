-- =====================================================
-- Extraído de: EXECUTE_ESTE_048.md
-- =====================================================
-- Execute este script no Supabase SQL Editor

-- DESABILITAR RLS
ALTER TABLE public.jobs DISABLE ROW LEVEL SECURITY;

-- REMOVER TODAS as políticas de UPDATE
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN 
    SELECT policyname 
    FROM pg_policies 
    WHERE tablename = 'jobs' AND cmd = 'UPDATE'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.jobs', r.policyname);
  END LOOP;
END $$;

-- REABILITAR RLS
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

-- Criar política NOVA com nome diferente
CREATE POLICY "jobs_update_by_company"
  ON public.jobs 
  FOR UPDATE
  USING (auth.uid() = company_id)
  WITH CHECK (auth.uid() = company_id);

SELECT id, title, is_active, deleted_at, updated_at
FROM public.jobs
ORDER BY updated_at DESC
LIMIT 3;