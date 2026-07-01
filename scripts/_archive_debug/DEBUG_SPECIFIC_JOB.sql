-- DEBUG: Verificar vaga específica
-- Execute este SQL no Supabase para verificar a vaga bdf88b66-5e20-4386-a403-0cc286443873

-- 1. Verificar se a vaga existe (sem filtros)
SELECT 
    'VAGA SEM FILTROS' as status,
    j.id,
    j.title,
    j.company_id,
    j.is_active,
    j.deleted_at,
    j.created_at,
    j.updated_at
FROM public.jobs j
WHERE j.id = 'bdf88b66-5e20-4386-a403-0cc286443873';

-- 2. Verificar com filtros da consulta
SELECT 
    'VAGA COM FILTROS' as status,
    j.id,
    j.title,
    j.company_id,
    j.is_active,
    j.deleted_at,
    CASE 
        WHEN j.deleted_at IS NOT NULL THEN '❌ DELETADA'
        WHEN j.is_active = false THEN '❌ INATIVA'
        WHEN j.is_active = true THEN '✅ ATIVA'
        ELSE '❓ STATUS DESCONHECIDO'
    END as status_vaga
FROM public.jobs j
WHERE j.id = 'bdf88b66-5e20-4386-a403-0cc286443873'
  AND j.is_active = true
  AND j.deleted_at IS NULL;

-- 3. Verificar empresa da vaga
SELECT 
    'EMPRESA DA VAGA' as status,
    j.id as job_id,
    j.title,
    j.company_id,
    p.id as profile_id,
    p.full_name,
    p.company_name,
    p.account_type,
    p.created_at as profile_created
FROM public.jobs j
LEFT JOIN public.profiles p ON j.company_id = p.id
WHERE j.id = 'bdf88b66-5e20-4386-a403-0cc286443873';

-- 4. Verificar todas as vagas ativas
SELECT 
    'VAGAS ATIVAS' as status,
    COUNT(*) as total
FROM public.jobs
WHERE deleted_at IS NULL 
  AND is_active = true;

-- 5. Verificar vagas recentes (últimas 10)
SELECT 
    'VAGAS RECENTES' as status,
    j.id,
    j.title,
    j.is_active,
    j.deleted_at,
    j.created_at
FROM public.jobs j
WHERE j.deleted_at IS NULL
ORDER BY j.created_at DESC
LIMIT 10;

-- 6. Verificar se há candidaturas para esta vaga
SELECT 
    'CANDIDATURAS' as status,
    COUNT(*) as total_candidaturas
FROM public.applications
WHERE job_id = 'bdf88b66-5e20-4386-a403-0cc286443873';

-- 7. Verificar candidaturas recentes
SELECT 
    'CANDIDATURAS RECENTES' as status,
    a.id,
    a.job_id,
    a.applicant_id,
    a.created_at,
    j.title as job_title
FROM public.applications a
JOIN public.jobs j ON a.job_id = j.id
ORDER BY a.created_at DESC
LIMIT 5;
