-- Corrigir política de UPDATE para permitir soft delete com deleted_at
-- Este script resolve o erro: "new row violates row-level security policy"

-- Remover política antiga de UPDATE
DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;

-- Criar nova política de UPDATE
-- USING: Só pode atualizar vagas que ainda não foram deletadas (deleted_at IS NULL)
-- WITH CHECK: Permite qualquer atualização (inclusive marcar deleted_at)
CREATE POLICY "jobs_update_company"
  ON public.jobs FOR UPDATE
  USING (auth.uid() = company_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = company_id);

-- Verificar a política criada
SELECT 
  schemaname, 
  tablename, 
  policyname, 
  permissive, 
  roles, 
  cmd, 
  qual as using_expression,
  with_check as with_check_expression
FROM pg_policies 
WHERE tablename = 'jobs' 
AND policyname = 'jobs_update_company';

-- Mensagem de sucesso
SELECT 'Política de UPDATE corrigida! Agora é possível deletar vagas.' as status;
