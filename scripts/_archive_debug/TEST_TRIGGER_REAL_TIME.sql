-- TESTE DO TRIGGER EM TEMPO REAL
-- Execute este SQL no Supabase para testar se o trigger funciona

-- 1. Verificar se trigger existe
SELECT 
    trigger_name,
    event_manipulation,
    event_object_table,
    action_timing,
    action_statement
FROM information_schema.triggers
WHERE trigger_name = 'update_job_applications_count_trigger';

-- 2. Verificar se função existe
SELECT 
    routine_name,
    routine_type
FROM information_schema.routines
WHERE routine_name = 'update_job_applications_count'
  AND routine_schema = 'public';

-- 3. Pegar uma vaga para teste
SELECT 
    j.id as job_id,
    j.title,
    j.applications_count as count_antes,
    p.id as user_id,
    p.full_name
FROM public.jobs j
CROSS JOIN public.profiles p
WHERE j.deleted_at IS NULL
  AND p.id != j.company_id  -- Usuário diferente do dono da vaga
  AND NOT EXISTS (
    SELECT 1 FROM public.applications a 
    WHERE a.job_id = j.id AND a.applicant_id = p.id
  )
LIMIT 1;

-- 4. TESTE MANUAL DO TRIGGER
-- Substitua os IDs pelos valores do resultado acima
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
        RAISE NOTICE '🧪 TESTANDO TRIGGER';
        RAISE NOTICE 'Job ID: %', test_job_id;
        RAISE NOTICE 'User ID: %', test_user_id;
        RAISE NOTICE 'Count antes: %', count_antes;
        
        -- Inserir candidatura (deve disparar trigger)
        INSERT INTO public.applications (job_id, applicant_id, cover_letter)
        VALUES (test_job_id, test_user_id, 'Teste do trigger')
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
        
        -- Verificar count final
        SELECT applications_count INTO count_depois
        FROM public.jobs
        WHERE id = test_job_id;
        
        RAISE NOTICE 'Count após limpeza: %', count_depois;
        
        IF count_depois = count_antes THEN
            RAISE NOTICE '✅ TRIGGER DELETE TAMBÉM FUNCIONOU!';
        ELSE
            RAISE NOTICE '❌ TRIGGER DELETE NÃO FUNCIONOU!';
        END IF;
        
    ELSE
        RAISE NOTICE '❌ Nenhuma vaga disponível para teste';
    END IF;
END $$;

-- 5. Verificar candidaturas recentes
SELECT 
    a.id,
    a.job_id,
    j.title,
    a.applicant_id,
    p.full_name as candidato,
    a.created_at
FROM public.applications a
JOIN public.jobs j ON a.job_id = j.id
JOIN public.profiles p ON a.applicant_id = p.id
ORDER BY a.created_at DESC
LIMIT 5;
