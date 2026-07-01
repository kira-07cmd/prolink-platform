-- DEBUG COMPLETO - Contagem de Candidatos
-- Execute este SQL no Supabase para diagnosticar o problema

-- 1. Verificar estrutura da tabela jobs
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'jobs' 
  AND table_schema = 'public'
  AND column_name IN ('applications_count', 'id', 'title', 'company_id')
ORDER BY column_name;

-- 2. Verificar se trigger existe
SELECT 
    trigger_name,
    event_manipulation,
    event_object_table,
    action_statement
FROM information_schema.triggers
WHERE trigger_name = 'update_job_applications_count_trigger';

-- 3. Verificar se função existe
SELECT 
    routine_name,
    routine_type,
    routine_definition
FROM information_schema.routines
WHERE routine_name = 'update_job_applications_count'
  AND routine_schema = 'public';

-- 4. Verificar candidaturas existentes
SELECT 
    'CANDIDATURAS EXISTENTES' as info,
    COUNT(*) as total_candidaturas
FROM public.applications;

-- 5. Verificar vagas existentes
SELECT 
    'VAGAS EXISTENTES' as info,
    COUNT(*) as total_vagas,
    COUNT(*) FILTER (WHERE applications_count > 0) as vagas_com_candidatos,
    COUNT(*) FILTER (WHERE applications_count = 0) as vagas_sem_candidatos
FROM public.jobs
WHERE deleted_at IS NULL;

-- 6. COMPARAÇÃO DETALHADA - Contagem real vs campo
SELECT 
    j.id,
    j.title,
    j.applications_count as campo_count,
    COUNT(a.id) as count_real,
    CASE 
        WHEN j.applications_count = COUNT(a.id) THEN '✅ CORRETO'
        WHEN j.applications_count < COUNT(a.id) THEN '❌ CAMPO MENOR'
        WHEN j.applications_count > COUNT(a.id) THEN '❌ CAMPO MAIOR'
        ELSE '❌ DIFERENTE'
    END as status,
    j.created_at
FROM public.jobs j
LEFT JOIN public.applications a ON j.id = a.job_id
WHERE j.deleted_at IS NULL
GROUP BY j.id, j.title, j.applications_count, j.created_at
HAVING j.applications_count != COUNT(a.id) OR COUNT(a.id) > 0
ORDER BY j.created_at DESC
LIMIT 20;

-- 7. Verificar candidaturas recentes
SELECT 
    'CANDIDATURAS RECENTES' as info,
    a.id,
    a.job_id,
    j.title,
    p.full_name as candidato,
    a.created_at
FROM public.applications a
JOIN public.jobs j ON a.job_id = j.id
JOIN public.profiles p ON a.applicant_id = p.id
WHERE j.deleted_at IS NULL
ORDER BY a.created_at DESC
LIMIT 10;

-- 8. Testar trigger manualmente (se existir)
DO $$
DECLARE
    test_job_id UUID;
    test_count_before INTEGER;
    test_count_after INTEGER;
BEGIN
    -- Pegar uma vaga com candidaturas
    SELECT j.id, j.applications_count INTO test_job_id, test_count_before
    FROM public.jobs j
    WHERE j.deleted_at IS NULL
      AND EXISTS (SELECT 1 FROM public.applications WHERE job_id = j.id)
    LIMIT 1;
    
    IF test_job_id IS NOT NULL THEN
        RAISE NOTICE 'Testando trigger com job_id: %', test_job_id;
        RAISE NOTICE 'Count antes: %', test_count_before;
        
        -- Simular INSERT (criar candidatura temporária)
        INSERT INTO public.applications (job_id, applicant_id, cover_letter)
        SELECT test_job_id, p.id, 'Teste trigger'
        FROM public.profiles p
        WHERE p.id != (SELECT company_id FROM public.jobs WHERE id = test_job_id)
        LIMIT 1;
        
        -- Verificar count depois
        SELECT applications_count INTO test_count_after
        FROM public.jobs
        WHERE id = test_job_id;
        
        RAISE NOTICE 'Count depois: %', test_count_after;
        
        IF test_count_after = test_count_before + 1 THEN
            RAISE NOTICE '✅ TRIGGER FUNCIONANDO!';
        ELSE
            RAISE NOTICE '❌ TRIGGER NÃO FUNCIONOU!';
        END IF;
        
        -- Limpar teste
        DELETE FROM public.applications 
        WHERE job_id = test_job_id 
          AND cover_letter = 'Teste trigger';
          
    ELSE
        RAISE NOTICE 'Nenhuma vaga com candidaturas encontrada para teste';
    END IF;
END $$;
