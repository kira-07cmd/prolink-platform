-- OPÇÃO NUCLEAR: Remover RLS completamente, recriar do zero

-- AVISO: Este script vai desabilitar e reabilitar RLS
-- Execute em horário de baixo tráfego se estiver em produção

-- Passo 1: Desabilitar RLS
ALTER TABLE public.jobs DISABLE ROW LEVEL SECURITY;

-- Passo 2: Remover TODAS as políticas
DROP POLICY IF EXISTS "jobs_select_active" ON public.jobs;
DROP POLICY IF EXISTS "jobs_select_own_company" ON public.jobs;
DROP POLICY IF EXISTS "jobs_select_all" ON public.jobs;
DROP POLICY IF EXISTS "jobs_insert_company" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update_by_company" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update_own" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update" ON public.jobs;
DROP POLICY IF EXISTS "jobs_delete_company" ON public.jobs;

-- Passo 3: Reabilitar RLS
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

-- Passo 4: Criar políticas DO ZERO

-- SELECT público (apenas ativas, não deletadas, não expiradas)
CREATE POLICY "jobs_select_active"
  ON public.jobs FOR SELECT
  USING (
    deleted_at IS NULL 
    AND is_active = true 
    AND (expires_at IS NULL OR expires_at > now())
  );

-- SELECT empresa (suas vagas, não deletadas)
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

-- UPDATE empresa - CRÍTICO - SEM RESTRIÇÕES NO WITH CHECK
CREATE POLICY "jobs_update_by_company"
  ON public.jobs FOR UPDATE
  USING (auth.uid() = company_id)
  WITH CHECK (auth.uid() = company_id);

-- Não criar política de DELETE física (forçar soft delete)

-- Passo 5: Verificar políticas criadas
SELECT 
  policyname,
  cmd,
  'Criada' as status
FROM pg_policies 
WHERE tablename = 'jobs'
ORDER BY cmd, policyname;

-- Mensagem
SELECT '✅ RLS recriado do zero! Teste deletar uma vaga agora.' as resultado;
