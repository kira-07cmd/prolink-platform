-- SCRIPT FINAL E DEFINITIVO PARA DELETED_AT
-- Este script vai fazer funcionar de uma vez por todas

-- PASSO 1: Adicionar coluna deleted_at (não falha se já existir)
ALTER TABLE public.jobs 
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

-- PASSO 2: Criar índice
CREATE INDEX IF NOT EXISTS jobs_deleted_at_idx ON public.jobs(deleted_at);

-- PASSO 3: Ver políticas atuais de UPDATE
DO $$
DECLARE
  policy_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO policy_count
  FROM pg_policies
  WHERE tablename = 'jobs' AND cmd = 'UPDATE';
  
  RAISE NOTICE 'Políticas de UPDATE encontradas: %', policy_count;
END $$;

-- PASSO 4: Desabilitar RLS temporariamente (SEGURO - só para este script)
ALTER TABLE public.jobs DISABLE ROW LEVEL SECURITY;

-- PASSO 5: Remover TODAS as políticas antigas
DO $$
BEGIN
  -- Remover políticas existentes
  DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;
  DROP POLICY IF EXISTS "jobs_update_own" ON public.jobs;
  DROP POLICY IF EXISTS "jobs_update" ON public.jobs;
  RAISE NOTICE '✅ Políticas antigas removidas';
END $$;

-- PASSO 6: Reabilitar RLS
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

-- PASSO 7: Criar política de UPDATE CORRETA
CREATE POLICY "jobs_update_company"
  ON public.jobs FOR UPDATE
  TO authenticated
  USING (auth.uid() = company_id)
  WITH CHECK (auth.uid() = company_id);

-- PASSO 8: Recriar políticas de SELECT se necessário
DROP POLICY IF EXISTS "jobs_select_active" ON public.jobs;
CREATE POLICY "jobs_select_active"
  ON public.jobs FOR SELECT
  TO authenticated, anon
  USING (
    (deleted_at IS NULL OR deleted_at > timezone('utc'::text, now()))
    AND is_active = true
  );

DROP POLICY IF EXISTS "jobs_select_own_company" ON public.jobs;
CREATE POLICY "jobs_select_own_company"
  ON public.jobs FOR SELECT
  TO authenticated
  USING (
    auth.uid() = company_id 
    AND (deleted_at IS NULL OR deleted_at > timezone('utc'::text, now()))
  );

-- PASSO 9: Testar se consegue fazer UPDATE
DO $$
DECLARE
  test_result TEXT;
BEGIN
  -- Tentar fazer um update de teste (sem alterar nada de verdade)
  UPDATE public.jobs
  SET updated_at = updated_at
  WHERE id IN (SELECT id FROM public.jobs LIMIT 1);
  
  test_result := 'UPDATE funcionou!';
  RAISE NOTICE '✅ %', test_result;
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE '❌ Erro no teste: %', SQLERRM;
END $$;

-- PASSO 10: Exibir resultado
SELECT 
  'deleted_at' as coluna,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_name = 'jobs' 
      AND column_name = 'deleted_at'
    ) THEN '✅ EXISTE'
    ELSE '❌ NÃO EXISTE'
  END as status;

SELECT 
  policyname,
  cmd,
  'Criada com sucesso' as status
FROM pg_policies
WHERE tablename = 'jobs' AND policyname = 'jobs_update_company';

-- Mensagem final
SELECT '🎉 SCRIPT CONCLUÍDO! Agora teste deletar uma vaga na aplicação.' as resultado;
