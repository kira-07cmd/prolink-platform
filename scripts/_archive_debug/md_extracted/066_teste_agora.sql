-- =====================================================
-- Extraído de: TESTE_AGORA.md
-- =====================================================
-- Execute este script no Supabase SQL Editor

SELECT 
  id, 
  title, 
  is_active, 
  deleted_at,
  updated_at
FROM public.jobs
ORDER BY updated_at DESC
LIMIT 3;

-- Garantir que RLS está habilitado
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

-- Remover COMPLETAMENTE a política antiga
DO $$
BEGIN
  EXECUTE 'DROP POLICY IF EXISTS jobs_update_company ON public.jobs';
END $$;

-- Criar política nova (linha única)
CREATE POLICY jobs_update_company ON public.jobs FOR UPDATE USING (auth.uid() = company_id) WITH CHECK (auth.uid() = company_id);

-- Verificar
SELECT 'Política recriada!' as status;