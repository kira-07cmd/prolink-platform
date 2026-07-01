-- =====================================================
-- Extraído de: JOB_EXPIRATION_SYSTEM.md
-- =====================================================
-- Execute este script no Supabase SQL Editor

CREATE POLICY "jobs_select_active"
  ON public.jobs FOR SELECT
  USING (
    is_active = true 
    AND (expires_at IS NULL OR expires_at > now())
  );

UPDATE public.jobs
SET is_active = true,
    updated_at = now()
WHERE id = 'job-id-aqui';

UPDATE public.jobs
SET expires_at = '2024-12-31T23:59:59Z',
    updated_at = now()
WHERE id = 'job-id-aqui';

UPDATE public.jobs
SET expires_at = NULL,
    updated_at = now()
WHERE id = 'job-id-aqui';