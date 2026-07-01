-- TESTE SIMPLES DO TRIGGER
-- Execute este SQL APÓS criar o trigger para testar

-- 1. Verificar se trigger existe
SELECT 
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM information_schema.triggers 
            WHERE trigger_name = 'update_job_applications_count_trigger'
        ) 
        THEN '✅ TRIGGER EXISTE'
        ELSE '❌ TRIGGER NÃO EXISTE'
    END as status_trigger;

-- 2. Verificar se função existe
SELECT 
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM information_schema.routines 
            WHERE routine_name = 'update_job_applications_count'
        ) 
        THEN '✅ FUNÇÃO EXISTE'
        ELSE '❌ FUNÇÃO NÃO EXISTE'
    END as status_funcao;

-- 3. Pegar uma vaga para teste
SELECT 
    j.id as job_id,
    j.title,
    j.applications_count,
    p.id as user_id,
    p.full_name
FROM public.jobs j
CROSS JOIN public.profiles p
WHERE j.deleted_at IS NULL
  AND p.id != j.company_id  -- Usuário diferente do dono
  AND NOT EXISTS (
    SELECT 1 FROM public.applications a 
    WHERE a.job_id = j.id AND a.applicant_id = p.id
  )
LIMIT 1;

-- 4. TESTE MANUAL (substitua os IDs pelos valores acima)
-- Exemplo: job_id = '123e4567-e89b-12d3-a456-426614174000'
-- Exemplo: user_id = '987fcdeb-51a2-43d1-9876-543210987654'

/*
-- DESCOMENTE E SUBSTITUA OS IDs PELOS VALORES DO PASSO 3:

DO $$
DECLARE
    test_job_id UUID := 'SUBSTITUA_PELO_JOB_ID';
    test_user_id UUID := 'SUBSTITUA_PELO_USER_ID';
    count_antes INTEGER;
    count_depois INTEGER;
    application_id UUID;
BEGIN
    -- Pegar count antes
    SELECT applications_count INTO count_antes
    FROM public.jobs
    WHERE id = test_job_id;
    
    RAISE NOTICE 'Count antes: %', count_antes;
    
    -- Inserir candidatura
    INSERT INTO public.applications (job_id, applicant_id, cover_letter)
    VALUES (test_job_id, test_user_id, 'Teste do trigger')
    RETURNING id INTO application_id;
    
    -- Pegar count depois
    SELECT applications_count INTO count_depois
    FROM public.jobs
    WHERE id = test_job_id;
    
    RAISE NOTICE 'Count depois: %', count_depois;
    
    IF count_depois = count_antes + 1 THEN
        RAISE NOTICE '✅ TRIGGER FUNCIONOU!';
    ELSE
        RAISE NOTICE '❌ TRIGGER NÃO FUNCIONOU!';
    END IF;
    
    -- Limpar teste
    DELETE FROM public.applications WHERE id = application_id;
    
    RAISE NOTICE 'Teste concluído!';
END $$;
*/

-- 5. Verificar candidaturas existentes
SELECT 
    'CANDIDATURAS EXISTENTES' as info,
    COUNT(*) as total
FROM public.applications;

-- 6. Verificar vagas com candidatos
SELECT 
    'VAGAS COM CANDIDATOS' as info,
    COUNT(*) as total
FROM public.jobs
WHERE applications_count > 0 AND deleted_at IS NULL;
