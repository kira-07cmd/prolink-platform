-- =====================================================
-- Extraído de: SOLUCAO_DEFINITIVA_APPLICATIONS_COUNT.md
-- =====================================================
-- Execute este script no Supabase SQL Editor

-- 1. Verificar estrutura da tabela
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'jobs' AND column_name = 'applications_count';

-- 2. Verificar candidaturas existentes
SELECT COUNT(*) as total_candidaturas FROM public.applications;

-- 3. Verificar contagem atual vs real
SELECT 
    j.id,
    j.title,
    j.applications_count as campo,
    COUNT(a.id) as real_count,
    CASE 
        WHEN j.applications_count = COUNT(a.id) THEN '✅ CORRETO'
        ELSE '❌ INCORRETO'
    END as status
FROM public.jobs j
LEFT JOIN public.applications a ON j.id = a.job_id
WHERE j.deleted_at IS NULL
GROUP BY j.id, j.title, j.applications_count
HAVING COUNT(a.id) > 0
ORDER BY j.created_at DESC;

-- 1. Garantir que a coluna existe
ALTER TABLE public.jobs 
ADD COLUMN IF NOT EXISTS applications_count INTEGER DEFAULT 0;

-- 2. Corrigir contagem de todas as vagas
UPDATE public.jobs 
SET applications_count = (
    SELECT COUNT(*) 
    FROM public.applications 
    WHERE applications.job_id = jobs.id
)
WHERE deleted_at IS NULL;

-- 3. Recriar função do trigger
CREATE OR REPLACE FUNCTION public.update_job_applications_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.jobs 
    SET applications_count = applications_count + 1,
        updated_at = NOW()
    WHERE id = NEW.job_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.jobs 
    SET applications_count = applications_count - 1,
        updated_at = NOW()
    WHERE id = OLD.job_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

-- 4. Recriar trigger
DROP TRIGGER IF EXISTS update_job_applications_count_trigger ON public.applications;
CREATE TRIGGER update_job_applications_count_trigger
  AFTER INSERT OR DELETE ON public.applications
  FOR EACH ROW
  EXECUTE FUNCTION public.update_job_applications_count();

-- 5. Dar permissões
GRANT EXECUTE ON FUNCTION public.update_job_applications_count() TO authenticated;

-- 6. Verificar resultado
SELECT 
    'RESULTADO FINAL' as info,
    j.id,
    j.title,
    j.applications_count,
    COUNT(a.id) as count_real,
    CASE 
        WHEN j.applications_count = COUNT(a.id) THEN '✅ PERFEITO'
        ELSE '❌ AINDA COM PROBLEMA'
    END as status
FROM public.jobs j
LEFT JOIN public.applications a ON j.id = a.job_id
WHERE j.deleted_at IS NULL
GROUP BY j.id, j.title, j.applications_count
HAVING COUNT(a.id) > 0
ORDER BY j.applications_count DESC
LIMIT 5;

SELECT '🎉 SOLUÇÃO APLICADA COM SUCESSO!' as resultado;