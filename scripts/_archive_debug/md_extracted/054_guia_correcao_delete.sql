-- =====================================================
-- Extraído de: GUIA_CORRECAO_DELETE.md
-- =====================================================
-- Execute este script no Supabase SQL Editor

SELECT 
  policyname, 
  pg_get_expr(qual, 'public.jobs'::regclass) as using_expression,
  pg_get_expr(with_check, 'public.jobs'::regclass) as with_check_expression
FROM pg_policies
WHERE tablename = 'jobs' AND policyname = 'jobs_update_company';

-- Copie e cole EXATAMENTE isto:

DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;

CREATE POLICY "jobs_update_company"
  ON public.jobs FOR UPDATE
  USING (auth.uid() = company_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = company_id);

ALTER TABLE public.jobs 
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;

CREATE INDEX IF NOT EXISTS jobs_deleted_at_idx ON public.jobs(deleted_at);