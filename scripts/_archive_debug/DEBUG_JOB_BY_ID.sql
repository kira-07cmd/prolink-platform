-- DEBUG: Verificar vaga específica por ID
-- Execute este SQL no Supabase para verificar se a vaga existe

-- 1. Verificar se a vaga existe
SELECT 
    'VERIFICAR VAGA POR ID' as info,
    j.id,
    j.title,
    j.company_id,
    j.is_active,
    j.deleted_at,
    j.created_at,
    CASE 
        WHEN j.deleted_at IS NOT NULL THEN '❌ DELETADA'
        WHEN j.is_active = false THEN '❌ INATIVA'
        WHEN j.is_active = true THEN '✅ ATIVA'
        ELSE '❓ STATUS DESCONHECIDO'
    END as status
FROM public.jobs j
WHERE j.id = 'bdf88b66-5e20-4386-a403-0cc286443873';

-- 2. Verificar empresa da vaga
SELECT 
    'EMPRESA DA VAGA' as info,
    j.id as job_id,
    j.title,
    j.company_id,
    p.id as profile_id,
    p.full_name,
    p.company_name,
    p.account_type
FROM public.jobs j
LEFT JOIN public.profiles p ON j.company_id = p.id
WHERE j.id = 'bdf88b66-5e20-4386-a403-0cc286443873';

-- 3. Verificar todas as vagas ativas
SELECT 
    'VAGAS ATIVAS' as info,
    COUNT(*) as total
FROM public.jobs
WHERE deleted_at IS NULL 
  AND is_active = true;

-- 4. Verificar vagas recentes
SELECT 
    'VAGAS RECENTES' as info,
    j.id,
    j.title,
    j.is_active,
    j.deleted_at,
    j.created_at
FROM public.jobs j
WHERE j.deleted_at IS NULL
ORDER BY j.created_at DESC
LIMIT 5;

-- 5. Verificar se há candidaturas para esta vaga
SELECT 
    'CANDIDATURAS PARA ESTA VAGA' as info,
    COUNT(*) as total_candidaturas
FROM public.applications
WHERE job_id = 'bdf88b66-5e20-4386-a403-0cc286443873';
