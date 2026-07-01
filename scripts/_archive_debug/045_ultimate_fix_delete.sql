-- SCRIPT DEFINITIVO PARA CORRIGIR DELETE
-- Execute este script se ainda estiver dando erro 42501

-- IMPORTANTE: Este script vai RECRIAR todas as políticas de jobs

-- Passo 1: Verificar se deleted_at existe
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'jobs' 
    AND column_name = 'deleted_at' 
    AND table_schema = 'public'
  ) THEN
    ALTER TABLE public.jobs ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;
    RAISE NOTICE '✅ Coluna deleted_at adicionada';
  ELSE
    RAISE NOTICE 'ℹ️ Coluna deleted_at já existe';
  END IF;
END $$;

-- Passo 2: Criar índice
CREATE INDEX IF NOT EXISTS jobs_deleted_at_idx ON public.jobs(deleted_at);

-- Passo 3: REMOVER TODAS as políticas existentes
DROP POLICY IF EXISTS "jobs_select_active" ON public.jobs;
DROP POLICY IF EXISTS "jobs_select_own_company" ON public.jobs;
DROP POLICY IF EXISTS "jobs_select_all" ON public.jobs;
DROP POLICY IF EXISTS "jobs_insert_company" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update_own" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update" ON public.jobs;
DROP POLICY IF EXISTS "jobs_delete_company" ON public.jobs;

-- Passo 4: RECRIAR políticas corretas

-- SELECT para público (apenas ativas e não deletadas)
CREATE POLICY "jobs_select_active"
  ON public.jobs FOR SELECT
  USING (
    deleted_at IS NULL 
    AND is_active = true 
    AND (expires_at IS NULL OR expires_at > timezone('utc'::text, now()))
  );

-- SELECT para empresa ver suas próprias vagas (ativas e inativas, mas não deletadas)
CREATE POLICY "jobs_select_own_company"
  ON public.jobs FOR SELECT
  USING (
    auth.uid() = company_id 
    AND deleted_at IS NULL
  );

-- INSERT para empresas criarem vagas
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

-- UPDATE para empresas (A POLÍTICA CRÍTICA!)
-- USANDO APENAS auth.uid() = company_id no WITH CHECK
CREATE POLICY "jobs_update_company"
  ON public.jobs FOR UPDATE
  USING (auth.uid() = company_id)
  WITH CHECK (auth.uid() = company_id);

-- DELETE físico (caso necessário no futuro)
CREATE POLICY "jobs_delete_company"
  ON public.jobs FOR DELETE
  USING (auth.uid() = company_id);

-- Passo 5: Verificar políticas criadas
SELECT 
  policyname,
  cmd,
  qual as using_clause,
  with_check
FROM pg_policies
WHERE tablename = 'jobs'
ORDER BY cmd, policyname;

-- Mensagem final
SELECT '✅ TODAS as políticas foram recriadas! Teste deletar uma vaga agora.' as status;
