-- Script super simples para corrigir política de DELETE
-- Execute este script se os outros estiverem dando erro

-- Passo 1: Adicionar coluna deleted_at se não existir
ALTER TABLE public.jobs 
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;

-- Passo 2: Criar índice
CREATE INDEX IF NOT EXISTS jobs_deleted_at_idx ON public.jobs(deleted_at);

-- Passo 3: Remover política antiga de UPDATE
DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;

-- Passo 4: Criar política nova (SEM restrições de deleted_at no WITH CHECK)
CREATE POLICY "jobs_update_company"
  ON public.jobs FOR UPDATE
  USING (auth.uid() = company_id)
  WITH CHECK (auth.uid() = company_id);

-- Passo 5: Atualizar política de SELECT para empresa
DROP POLICY IF EXISTS "jobs_select_own_company" ON public.jobs;
CREATE POLICY "jobs_select_own_company"
  ON public.jobs FOR SELECT
  USING (auth.uid() = company_id AND deleted_at IS NULL);

-- Passo 6: Atualizar política de SELECT pública
DROP POLICY IF EXISTS "jobs_select_active" ON public.jobs;
CREATE POLICY "jobs_select_active"
  ON public.jobs FOR SELECT
  USING (
    deleted_at IS NULL 
    AND is_active = true 
    AND (expires_at IS NULL OR expires_at > timezone('utc'::text, now()))
  );

-- Pronto! Agora teste deletar uma vaga na aplicação.
