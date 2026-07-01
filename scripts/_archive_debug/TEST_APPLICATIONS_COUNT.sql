-- TESTE SIMPLES - Contagem de Candidatos
-- Execute este SQL no Supabase

-- 1. Verificar se applications_count existe
SELECT 
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'jobs' AND column_name = 'applications_count'
        ) 
        THEN '✅ Campo applications_count EXISTE'
        ELSE '❌ Campo applications_count NÃO EXISTE'
    END as status;

-- 2. Verificar candidaturas existentes
SELECT 
    'CANDIDATURAS' as tipo,
    COUNT(*) as quantidade
FROM public.applications;

-- 3. Verificar vagas e suas contagens
SELECT 
    j.id,
    j.title,
    j.applications_count as campo_count,
    COUNT(a.id) as count_real,
    CASE 
        WHEN j.applications_count = COUNT(a.id) THEN '✅ CORRETO'
        ELSE '❌ INCORRETO'
    END as status
FROM public.jobs j
LEFT JOIN public.applications a ON j.id = a.job_id
WHERE j.deleted_at IS NULL
GROUP BY j.id, j.title, j.applications_count
HAVING COUNT(a.id) > 0 OR j.applications_count > 0
ORDER BY j.created_at DESC
LIMIT 10;

-- 4. CORRIGIR CONTAGEM (Execute se necessário)
UPDATE public.jobs 
SET applications_count = (
    SELECT COUNT(*) 
    FROM public.applications 
    WHERE applications.job_id = jobs.id
)
WHERE deleted_at IS NULL;

-- 5. Verificar após correção
SELECT 
    'APÓS CORREÇÃO' as info,
    j.id,
    j.title,
    j.applications_count,
    COUNT(a.id) as count_real
FROM public.jobs j
LEFT JOIN public.applications a ON j.id = a.job_id
WHERE j.deleted_at IS NULL
GROUP BY j.id, j.title, j.applications_count
HAVING COUNT(a.id) > 0
ORDER BY j.applications_count DESC
LIMIT 5;
