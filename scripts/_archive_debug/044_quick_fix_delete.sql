-- SCRIPT SUPER SIMPLES - Execute este para corrigir o delete
-- Sem diagnósticos, apenas correções

-- 1. Adicionar coluna deleted_at
ALTER TABLE public.jobs 
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;

-- 2. Criar índice
CREATE INDEX IF NOT EXISTS jobs_deleted_at_idx ON public.jobs(deleted_at);

-- 3. Remover políticas antigas
DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;

-- 4. Criar política CORRETA (permite marcar deleted_at)
CREATE POLICY "jobs_update_company"
  ON public.jobs FOR UPDATE
  USING (auth.uid() = company_id)
  WITH CHECK (auth.uid() = company_id);

-- 5. Atualizar SELECT da empresa (não mostrar deletadas)
DROP POLICY IF EXISTS "jobs_select_own_company" ON public.jobs;
CREATE POLICY "jobs_select_own_company"
  ON public.jobs FOR SELECT
  USING (auth.uid() = company_id AND deleted_at IS NULL);

-- 6. Atualizar SELECT público (não mostrar deletadas)
DROP POLICY IF EXISTS "jobs_select_active" ON public.jobs;
CREATE POLICY "jobs_select_active"
  ON public.jobs FOR SELECT
  USING (deleted_at IS NULL AND is_active = true);

-- Pronto! Agora teste deletar uma vaga.
