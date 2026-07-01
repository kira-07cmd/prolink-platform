-- =====================================================
-- Extraído de: EXECUTE_ESTE_SCRIPT.md
-- =====================================================
-- Execute este script no Supabase SQL Editor

-- COPIE DAQUI ⬇️

-- Adicionar deleted_at se não existir
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'jobs' 
    AND column_name = 'deleted_at' 
    AND table_schema = 'public'
  ) THEN
    ALTER TABLE public.jobs ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;
  END IF;
END $$;

-- Criar índice
CREATE INDEX IF NOT EXISTS jobs_deleted_at_idx ON public.jobs(deleted_at);

-- REMOVER TODAS as políticas
DROP POLICY IF EXISTS "jobs_select_active" ON public.jobs;
DROP POLICY IF EXISTS "jobs_select_own_company" ON public.jobs;
DROP POLICY IF EXISTS "jobs_select_all" ON public.jobs;
DROP POLICY IF EXISTS "jobs_insert_company" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update_own" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update" ON public.jobs;
DROP POLICY IF EXISTS "jobs_delete_company" ON public.jobs;

-- RECRIAR políticas corretas

-- SELECT público
CREATE POLICY "jobs_select_active"
  ON public.jobs FOR SELECT
  USING (
    deleted_at IS NULL 
    AND is_active = true 
    AND (expires_at IS NULL OR expires_at > timezone('utc'::text, now()))
  );

-- SELECT empresa
CREATE POLICY "jobs_select_own_company"
  ON public.jobs FOR SELECT
  USING (
    auth.uid() = company_id 
    AND deleted_at IS NULL
  );

-- INSERT empresa
CREATE POLICY "jobs_insert_company"
  ON public.jobs FOR INSERT
  WITH CHECK (
    auth.uid() = company_id 
    AND EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() 
      AND account_type = 'company'
    )
  );

-- UPDATE empresa (CRÍTICO!)
CREATE POLICY "jobs_update_company"
  ON public.jobs FOR UPDATE
  USING (auth.uid() = company_id)
  WITH CHECK (auth.uid() = company_id);

-- DELETE empresa
CREATE POLICY "jobs_delete_company"
  ON public.jobs FOR DELETE
  USING (auth.uid() = company_id);

-- ATÉ AQUI ⬆️