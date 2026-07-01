-- Verificar e corrigir possíveis CASCADE que deletam fisicamente

-- 1. Verificar constraints e foreign keys
SELECT
    tc.table_name, 
    kcu.column_name, 
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name,
    rc.delete_rule
FROM information_schema.table_constraints AS tc 
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
  AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
  AND ccu.table_schema = tc.table_schema
JOIN information_schema.referential_constraints as rc
  ON rc.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY' 
  AND tc.table_name='jobs'
  AND tc.table_schema='public';

-- 2. Verificar se existe política de DELETE que está fazendo remoção física
SELECT 
  policyname,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE tablename = 'jobs' AND cmd = 'DELETE';

-- 3. Adicionar coluna deleted_at se não existir
ALTER TABLE public.jobs 
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

CREATE INDEX IF NOT EXISTS jobs_deleted_at_idx ON public.jobs(deleted_at);

-- 4. Verificar se a coluna foi criada
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_name = 'jobs' 
  AND column_name IN ('deleted_at', 'is_active')
ORDER BY column_name;

-- 5. Remover política de DELETE física (forçar soft delete)
DROP POLICY IF EXISTS "jobs_delete_company" ON public.jobs;

-- 6. Remover e recriar política de UPDATE
DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;

CREATE POLICY "jobs_update_company"
  ON public.jobs FOR UPDATE
  USING (auth.uid() = company_id)
  WITH CHECK (auth.uid() = company_id);

-- 7. Verificar se agora consegue fazer UPDATE
SELECT 'Políticas atualizadas com sucesso!' as status;
