-- =====================================================
-- Extraído de: SOLUCAO_TEMPORARIA_DELETE.md
-- =====================================================
-- Execute este script no Supabase SQL Editor

-- No Supabase Dashboard > SQL Editor

ALTER TABLE public.jobs 
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;

CREATE INDEX IF NOT EXISTS jobs_deleted_at_idx ON public.jobs(deleted_at);

DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;

CREATE POLICY "jobs_update_company"
  ON public.jobs FOR UPDATE
  USING (auth.uid() = company_id)
  WITH CHECK (auth.uid() = company_id);