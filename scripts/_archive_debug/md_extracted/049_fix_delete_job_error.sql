-- =====================================================
-- Extraído de: FIX_DELETE_JOB_ERROR.md
-- =====================================================
-- Execute este script no Supabase SQL Editor

-- Corrigir política de UPDATE para permitir soft delete
-- A política de SELECT estava impedindo o UPDATE de is_active para false

-- Remover política antiga de SELECT
DROP POLICY IF EXISTS "jobs_select_active" ON public.jobs;

-- Criar nova política de SELECT que permite visualizar vagas ativas
CREATE POLICY "jobs_select_active"
  ON public.jobs FOR SELECT
  USING (is_active = true);

-- Remover política antiga de UPDATE
DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;

-- Criar nova política de UPDATE que permite a empresa atualizar suas próprias vagas
-- Mesmo que is_active seja false (para permitir soft delete)
CREATE POLICY "jobs_update_company"
  ON public.jobs FOR UPDATE
  USING (auth.uid() = company_id)
  WITH CHECK (auth.uid() = company_id);

-- Adicionar política para empresa visualizar todas suas vagas (ativas e inativas)
DROP POLICY IF EXISTS "jobs_select_own_company" ON public.jobs;
CREATE POLICY "jobs_select_own_company"
  ON public.jobs FOR SELECT
  USING (auth.uid() = company_id);