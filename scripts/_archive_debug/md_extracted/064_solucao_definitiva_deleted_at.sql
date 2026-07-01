-- =====================================================
-- Extraído de: SOLUCAO_DEFINITIVA_DELETED_AT.md
-- =====================================================
-- Execute este script no Supabase SQL Editor

-- Criar coluna se não existir
ALTER TABLE public.jobs 
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS jobs_deleted_at_idx ON public.jobs(deleted_at);

-- Criar função que bypassa RLS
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
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Verificar permissão
  IF NOT EXISTS (
    SELECT 1 FROM public.jobs 
    WHERE jobs.id = job_id 
    AND jobs.company_id = user_id
  ) THEN
    RAISE EXCEPTION 'Você não tem permissão para deletar esta vaga';
  END IF;

  -- Soft delete (apenas deleted_at)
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

-- Dar permissão
GRANT EXECUTE ON FUNCTION soft_delete_job(UUID, UUID) TO authenticated;

-- Atualizar políticas SELECT
DROP POLICY IF EXISTS "jobs_select_active" ON public.jobs;
CREATE POLICY "jobs_select_active"
  ON public.jobs FOR SELECT
  USING (deleted_at IS NULL AND is_active = true);

DROP POLICY IF EXISTS "jobs_select_own_company" ON public.jobs;
CREATE POLICY "jobs_select_own_company"
  ON public.jobs FOR SELECT
  USING (auth.uid() = company_id AND deleted_at IS NULL);

SELECT id, title, is_active, deleted_at
FROM public.jobs
ORDER BY updated_at DESC
LIMIT 3;