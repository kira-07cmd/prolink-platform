-- =====================================================
-- Extraído de: EXECUTE_AGORA.md
-- =====================================================
-- Execute este script no Supabase SQL Editor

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