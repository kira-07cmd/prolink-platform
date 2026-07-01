-- =====================================================
-- Extraído de: INSTRUCOES_SOFTDELETE.md
-- =====================================================
-- Execute este script no Supabase SQL Editor

-- Ver uma vaga que você "deletou"
SELECT id, title, is_active, deleted_at, created_at
FROM jobs
ORDER BY created_at DESC
LIMIT 5;

-- COPIE ESTAS 7 LINHAS:

ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;
CREATE INDEX IF NOT EXISTS jobs_deleted_at_idx ON public.jobs(deleted_at);
DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;
DROP POLICY IF EXISTS "jobs_delete_company" ON public.jobs;
CREATE POLICY "jobs_update_company" ON public.jobs FOR UPDATE USING (auth.uid() = company_id) WITH CHECK (auth.uid() = company_id);
CREATE POLICY "jobs_select_own_company" ON public.jobs FOR SELECT USING (auth.uid() = company_id AND deleted_at IS NULL);
CREATE POLICY "jobs_select_active" ON public.jobs FOR SELECT USING (deleted_at IS NULL AND is_active = true);