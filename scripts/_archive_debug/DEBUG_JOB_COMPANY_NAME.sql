-- DEBUG: Verificar dados da empresa nas vagas
-- Execute este SQL no Supabase para verificar se os dados estão corretos

-- 1. Verificar estrutura da tabela jobs
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_name = 'jobs' 
  AND table_schema = 'public'
  AND column_name IN ('id', 'title', 'company_id', 'description')
ORDER BY column_name;

-- 2. Verificar estrutura da tabela profiles
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_name = 'profiles' 
  AND table_schema = 'public'
  AND column_name IN ('id', 'full_name', 'company_name', 'account_type')
ORDER BY column_name;

-- 3. Verificar vagas e suas empresas
SELECT 
    j.id as job_id,
    j.title as job_title,
    j.company_id,
    p.id as profile_id,
    p.full_name,
    p.company_name,
    p.account_type,
    CASE 
        WHEN p.account_type = 'company' THEN p.company_name
        WHEN p.account_type = 'personal' THEN p.full_name
        ELSE 'N/A'
    END as display_name
FROM public.jobs j
LEFT JOIN public.profiles p ON j.company_id = p.id
WHERE j.deleted_at IS NULL
  AND j.is_active = true
ORDER BY j.created_at DESC
LIMIT 10;

-- 4. Verificar se há vagas sem empresa associada
SELECT 
    'VAGAS SEM EMPRESA' as status,
    COUNT(*) as quantidade
FROM public.jobs j
LEFT JOIN public.profiles p ON j.company_id = p.id
WHERE j.deleted_at IS NULL
  AND j.is_active = true
  AND p.id IS NULL;

-- 5. Verificar perfis de empresa
SELECT 
    'PERFIS DE EMPRESA' as status,
    COUNT(*) as quantidade
FROM public.profiles
WHERE account_type = 'company';

-- 6. Verificar perfis pessoais
SELECT 
    'PERFIS PESSOAIS' as status,
    COUNT(*) as quantidade
FROM public.profiles
WHERE account_type = 'personal';

-- 7. Exemplo de vaga específica (substitua o ID por uma vaga real)
-- SELECT 
--     j.id,
--     j.title,
--     j.company_id,
--     p.company_name,
--     p.full_name,
--     p.account_type
-- FROM public.jobs j
-- LEFT JOIN public.profiles p ON j.company_id = p.id
-- WHERE j.id = 'SUBSTITUA_PELO_ID_DA_VAGA';
