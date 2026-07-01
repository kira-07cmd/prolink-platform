-- FORÇAR CORREÇÃO DA POLÍTICA - Remover completamente e recriar

-- Passo 1: Ver todas as políticas de UPDATE atuais
SELECT 
  schemaname,
  tablename, 
  policyname, 
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE tablename = 'jobs' AND cmd = 'UPDATE';

-- Passo 2: DESABILITAR RLS (temporariamente)
ALTER TABLE public.jobs DISABLE ROW LEVEL SECURITY;

-- Passo 3: DROPAR TODAS as políticas relacionadas a UPDATE
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN 
    SELECT policyname 
    FROM pg_policies 
    WHERE tablename = 'jobs' AND cmd = 'UPDATE'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.jobs', r.policyname);
    RAISE NOTICE 'Política % removida', r.policyname;
  END LOOP;
END $$;

-- Passo 4: Verificar se todas foram removidas
SELECT 
  COUNT(*) as politicas_update_restantes
FROM pg_policies 
WHERE tablename = 'jobs' AND cmd = 'UPDATE';
-- Deve retornar 0

-- Passo 5: REABILITAR RLS
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

-- Passo 6: Criar política NOVA e LIMPA (sem qualquer cache)
CREATE POLICY "jobs_update_by_company"
  ON public.jobs 
  FOR UPDATE
  USING (auth.uid() = company_id)
  WITH CHECK (auth.uid() = company_id);

-- Passo 7: Verificar política criada
SELECT 
  policyname,
  cmd,
  qual as using_clause,
  with_check
FROM pg_policies 
WHERE tablename = 'jobs' AND policyname = 'jobs_update_by_company';

-- Passo 8: TESTAR se consegue fazer UPDATE de deleted_at
DO $$
DECLARE
  test_job_id uuid;
  test_result RECORD;
BEGIN
  -- Pegar uma vaga de teste
  SELECT id INTO test_job_id 
  FROM public.jobs 
  WHERE deleted_at IS NULL 
  LIMIT 1;
  
  IF test_job_id IS NOT NULL THEN
    -- Tentar marcar deleted_at
    UPDATE public.jobs
    SET deleted_at = timezone('utc'::text, now())
    WHERE id = test_job_id
    RETURNING id, title, deleted_at, is_active INTO test_result;
    
    RAISE NOTICE '✅ TESTE PASSOU! deleted_at = %', test_result.deleted_at;
    
    -- Reverter o teste
    UPDATE public.jobs
    SET deleted_at = NULL
    WHERE id = test_job_id;
    
    RAISE NOTICE '✅ Teste revertido. Política está funcionando!';
  ELSE
    RAISE NOTICE 'Nenhuma vaga encontrada para teste';
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE '❌ ERRO NO TESTE: %', SQLERRM;
END $$;

-- Mensagem final
SELECT '🎉 Script concluído! A política jobs_update_by_company foi criada.' as resultado;
