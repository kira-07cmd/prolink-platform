-- CRIAR TRIGGER E FUNÇÃO DO ZERO
-- Execute este SQL no Supabase para criar tudo

-- 1. Garantir que a coluna applications_count existe
ALTER TABLE public.jobs 
ADD COLUMN IF NOT EXISTS applications_count INTEGER DEFAULT 0;

-- 2. Criar função do trigger
CREATE OR REPLACE FUNCTION public.update_job_applications_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    -- Incrementar contador quando nova candidatura é criada
    UPDATE public.jobs 
    SET applications_count = applications_count + 1,
        updated_at = NOW()
    WHERE id = NEW.job_id;
    RETURN NEW;
    
  ELSIF TG_OP = 'DELETE' THEN
    -- Decrementar contador quando candidatura é removida
    UPDATE public.jobs 
    SET applications_count = applications_count - 1,
        updated_at = NOW()
    WHERE id = OLD.job_id;
    RETURN OLD;
  END IF;
  
  RETURN NULL;
END;
$$;

-- 3. Criar trigger
CREATE TRIGGER update_job_applications_count_trigger
  AFTER INSERT OR DELETE ON public.applications
  FOR EACH ROW
  EXECUTE FUNCTION public.update_job_applications_count();

-- 4. Dar permissões
GRANT EXECUTE ON FUNCTION public.update_job_applications_count() TO authenticated;

-- 5. Corrigir contagem atual de todas as vagas
UPDATE public.jobs 
SET applications_count = (
    SELECT COUNT(*) 
    FROM public.applications 
    WHERE applications.job_id = jobs.id
)
WHERE deleted_at IS NULL;

-- 6. Verificar se foi criado corretamente
SELECT 
    'VERIFICAÇÃO' as status,
    trigger_name,
    event_manipulation,
    event_object_table
FROM information_schema.triggers
WHERE trigger_name = 'update_job_applications_count_trigger';

-- 7. Verificar função
SELECT 
    'FUNÇÃO CRIADA' as status,
    routine_name,
    routine_type
FROM information_schema.routines
WHERE routine_name = 'update_job_applications_count'
  AND routine_schema = 'public';

-- 8. Verificar contagem corrigida
SELECT 
    'CONTAGEM CORRIGIDA' as status,
    j.id,
    j.title,
    j.applications_count,
    COUNT(a.id) as count_real,
    CASE 
        WHEN j.applications_count = COUNT(a.id) THEN '✅ CORRETO'
        ELSE '❌ INCORRETO'
    END as verificacao
FROM public.jobs j
LEFT JOIN public.applications a ON j.id = a.job_id
WHERE j.deleted_at IS NULL
GROUP BY j.id, j.title, j.applications_count
HAVING COUNT(a.id) > 0
ORDER BY j.applications_count DESC
LIMIT 5;

SELECT '🎉 TRIGGER E FUNÇÃO CRIADOS COM SUCESSO!' as resultado;
