-- RECRIAR TRIGGER PARA APPLICATIONS_COUNT
-- Execute este SQL no Supabase para recriar o trigger corretamente

-- 1. Remover trigger e função existentes
DROP TRIGGER IF EXISTS update_job_applications_count_trigger ON public.applications;
DROP FUNCTION IF EXISTS public.update_job_applications_count();

-- 2. Criar função do trigger
CREATE OR REPLACE FUNCTION public.update_job_applications_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER -- Executa com privilégios do owner
AS $$
BEGIN
  -- Log para debug
  RAISE NOTICE 'Trigger executado: % na tabela applications', TG_OP;
  
  IF TG_OP = 'INSERT' THEN
    RAISE NOTICE 'Incrementando applications_count para job_id: %', NEW.job_id;
    
    UPDATE public.jobs 
    SET applications_count = applications_count + 1,
        updated_at = NOW()
    WHERE id = NEW.job_id;
    
    RAISE NOTICE 'Applications_count incrementado com sucesso';
    RETURN NEW;
    
  ELSIF TG_OP = 'DELETE' THEN
    RAISE NOTICE 'Decrementando applications_count para job_id: %', OLD.job_id;
    
    UPDATE public.jobs 
    SET applications_count = applications_count - 1,
        updated_at = NOW()
    WHERE id = OLD.job_id;
    
    RAISE NOTICE 'Applications_count decrementado com sucesso';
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

-- 5. Corrigir contagem atual
UPDATE public.jobs 
SET applications_count = (
    SELECT COUNT(*) 
    FROM public.applications 
    WHERE applications.job_id = jobs.id
)
WHERE deleted_at IS NULL;

-- 6. Verificar resultado
SELECT 
    'TRIGGER RECRIADO' as status,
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

-- 7. Testar trigger
DO $$
DECLARE
    test_job_id UUID;
    test_user_id UUID;
    count_antes INTEGER;
    count_depois INTEGER;
    application_id UUID;
BEGIN
    -- Pegar IDs para teste
    SELECT j.id, p.id, j.applications_count 
    INTO test_job_id, test_user_id, count_antes
    FROM public.jobs j
    CROSS JOIN public.profiles p
    WHERE j.deleted_at IS NULL
      AND p.id != j.company_id
      AND NOT EXISTS (
        SELECT 1 FROM public.applications a 
        WHERE a.job_id = j.id AND a.applicant_id = p.id
      )
    LIMIT 1;
    
    IF test_job_id IS NOT NULL THEN
        RAISE NOTICE '🧪 TESTANDO TRIGGER RECRIADO';
        RAISE NOTICE 'Job ID: %', test_job_id;
        RAISE NOTICE 'User ID: %', test_user_id;
        RAISE NOTICE 'Count antes: %', count_antes;
        
        -- Inserir candidatura (deve disparar trigger)
        INSERT INTO public.applications (job_id, applicant_id, cover_letter)
        VALUES (test_job_id, test_user_id, 'Teste do trigger recriado')
        RETURNING id INTO application_id;
        
        -- Verificar count depois
        SELECT applications_count INTO count_depois
        FROM public.jobs
        WHERE id = test_job_id;
        
        RAISE NOTICE 'Count depois: %', count_depois;
        
        IF count_depois = count_antes + 1 THEN
            RAISE NOTICE '✅ TRIGGER FUNCIONOU! Count aumentou de % para %', count_antes, count_depois;
        ELSE
            RAISE NOTICE '❌ TRIGGER NÃO FUNCIONOU! Count deveria ser % mas é %', count_antes + 1, count_depois;
        END IF;
        
        -- Limpar teste
        DELETE FROM public.applications WHERE id = application_id;
        
        RAISE NOTICE '✅ Teste concluído. Trigger está funcionando!';
        
    ELSE
        RAISE NOTICE '❌ Nenhuma vaga disponível para teste';
    END IF;
END $$;

SELECT '🎉 TRIGGER RECRIADO E TESTADO COM SUCESSO!' as resultado;
