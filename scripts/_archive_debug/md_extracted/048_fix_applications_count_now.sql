-- =====================================================
-- Extraído de: FIX_APPLICATIONS_COUNT_NOW.md
-- =====================================================
-- Execute este script no Supabase SQL Editor

-- Corrigir applications_count de todas as vagas
UPDATE public.jobs 
SET applications_count = (
    SELECT COUNT(*) 
    FROM public.applications 
    WHERE applications.job_id = jobs.id
)
WHERE deleted_at IS NULL;

-- Verificar resultado
SELECT 
    j.id,
    j.title,
    j.applications_count,
    COUNT(a.id) as count_real,
    CASE 
        WHEN j.applications_count = COUNT(a.id) THEN '✅ CORRETO'
        ELSE '❌ AINDA INCORRETO'
    END as status
FROM public.jobs j
LEFT JOIN public.applications a ON j.id = a.job_id
WHERE j.deleted_at IS NULL
GROUP BY j.id, j.title, j.applications_count
ORDER BY j.applications_count DESC
LIMIT 10;

-- Verificar se trigger existe
SELECT 
    CASE 
        WHEN EXISTS (
            SELECT 1 
            FROM information_schema.triggers 
            WHERE trigger_name = 'update_job_applications_count_trigger'
              AND event_object_table = 'applications'
        ) 
        THEN '✅ Trigger EXISTE'
        ELSE '❌ Trigger NÃO EXISTE - Execute script abaixo'
    END as status;

-- Se trigger não existir, recriar:
CREATE OR REPLACE FUNCTION public.update_job_applications_count()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.jobs 
    SET applications_count = applications_count + 1 
    WHERE id = NEW.job_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.jobs 
    SET applications_count = applications_count - 1 
    WHERE id = OLD.job_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS update_job_applications_count_trigger ON public.applications;
CREATE TRIGGER update_job_applications_count_trigger
  AFTER INSERT OR DELETE ON public.applications
  FOR EACH ROW
  EXECUTE FUNCTION public.update_job_applications_count();

SELECT '🎉 Trigger recriado com sucesso!' as resultado;