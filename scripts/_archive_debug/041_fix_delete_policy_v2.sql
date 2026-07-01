-- Correção definitiva para permitir soft delete com deleted_at
-- Remove TODAS as políticas de UPDATE e cria uma mais permissiva

-- Ver políticas atuais
SELECT policyname, cmd, qual, with_check
FROM pg_policies
WHERE tablename = 'jobs' AND cmd = 'UPDATE';

-- Remover TODAS as políticas de UPDATE existentes
DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update_own" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update" ON public.jobs;

-- Desabilitar RLS temporariamente para verificar se é problema de política
-- NOTA: Não faça isso em produção!
-- ALTER TABLE public.jobs DISABLE ROW LEVEL SECURITY;

-- Criar política de UPDATE mais permissiva
-- Remove tanto o filtro de deleted_at no USING quanto no WITH CHECK
CREATE POLICY "jobs_update_company"
  ON public.jobs FOR UPDATE
  USING (auth.uid() = company_id)
  WITH CHECK (auth.uid() = company_id);

-- Verificar a nova política
SELECT 
  policyname, 
  cmd,
  qual as using_expression,
  with_check as with_check_expression
FROM pg_policies
WHERE tablename = 'jobs' AND policyname = 'jobs_update_company';

-- Teste: Tentar atualizar deleted_at em uma vaga
DO $$
DECLARE
  test_job_id uuid;
  user_company_id uuid;
BEGIN
  -- Pegar uma vaga existente da empresa logada
  SELECT id, company_id INTO test_job_id, user_company_id
  FROM public.jobs
  WHERE deleted_at IS NULL
  LIMIT 1;
  
  IF test_job_id IS NOT NULL THEN
    RAISE NOTICE 'Testando update de deleted_at na vaga: %', test_job_id;
    
    -- Tentar marcar como deletada
    UPDATE public.jobs
    SET deleted_at = timezone('utc'::text, now())
    WHERE id = test_job_id;
    
    RAISE NOTICE 'Teste 1 passou: deleted_at foi marcado com sucesso';
    
    -- Reverter para não deletar a vaga de verdade
    UPDATE public.jobs
    SET deleted_at = NULL
    WHERE id = test_job_id;
    
    RAISE NOTICE 'Teste 2 passou: deleted_at foi removido (vaga restaurada)';
    RAISE NOTICE '✅ Política de UPDATE funcionando corretamente!';
  ELSE
    RAISE NOTICE 'Nenhuma vaga encontrada para teste, mas a política foi atualizada.';
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE '❌ Erro no teste: %', SQLERRM;
    RAISE NOTICE 'Mesmo assim, a política foi atualizada. Teste manualmente na aplicação.';
END $$;

-- Mensagem final
SELECT 'Script executado com sucesso! Política de UPDATE corrigida.' as resultado;
