-- =====================================================
-- Extraído de: FIX_DELETE_RLS_ERROR.md
-- =====================================================
-- Execute este script no Supabase SQL Editor

CREATE POLICY "jobs_update_company"
  ON public.jobs FOR UPDATE
  USING (auth.uid() = company_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = company_id AND deleted_at IS NULL);  ❌

CREATE POLICY "jobs_update_company"
  ON public.jobs FOR UPDATE
  USING (auth.uid() = company_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = company_id);  ✅

-- Remover política antiga
DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;

-- Criar política corrigida
CREATE POLICY "jobs_update_company"
  ON public.jobs FOR UPDATE
  USING (auth.uid() = company_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = company_id);

-- ❌ Incorreto (impede soft delete)
WITH CHECK (deleted_at IS NULL)
-- Após UPDATE: deleted_at = '2025-10-12' ≠ NULL → ERRO!

-- ✅ Correto (permite soft delete)
WITH CHECK (auth.uid() = company_id)
-- Após UPDATE: company_id não muda → OK!