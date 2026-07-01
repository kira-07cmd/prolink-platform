-- =====================================================
-- Extraído de: IGNORE_049_EXECUTE_050.md
-- =====================================================
-- Execute este script no Supabase SQL Editor

-- DESABILITAR RLS
ALTER TABLE public.jobs DISABLE ROW LEVEL SECURITY;

-- REMOVER TODAS as políticas de UPDATE
DROP POLICY IF EXISTS "jobs_select_active" ON public.jobs;
DROP POLICY IF EXISTS "jobs_select_own_company" ON public.jobs;
DROP POLICY IF EXISTS "jobs_select_all" ON public.jobs;
DROP POLICY IF EXISTS "jobs_insert_company" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update_by_company" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update_own" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update" ON public.jobs;
DROP POLICY IF EXISTS "jobs_delete_company" ON public.jobs;

-- REABILITAR RLS
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

-- CRIAR políticas do zero

CREATE POLICY "jobs_select_active"
  ON public.jobs FOR SELECT
  USING (deleted_at IS NULL AND is_active = true AND (expires_at IS NULL OR expires_at > now()));

CREATE POLICY "jobs_select_own_company"
  ON public.jobs FOR SELECT
  USING (auth.uid() = company_id AND deleted_at IS NULL);

CREATE POLICY "jobs_insert_company"
  ON public.jobs FOR INSERT
  WITH CHECK (auth.uid() = company_id AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND account_type = 'company'));

CREATE POLICY "jobs_update_by_company"
  ON public.jobs FOR UPDATE
  USING (auth.uid() = company_id)
  WITH CHECK (auth.uid() = company_id);