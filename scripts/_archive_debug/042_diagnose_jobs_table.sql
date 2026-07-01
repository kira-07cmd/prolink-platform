-- Script de diagnóstico para verificar estrutura da tabela jobs

-- 1. Verificar todas as colunas da tabela jobs
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name = 'jobs'
ORDER BY ordinal_position;

-- 2. Verificar todas as políticas RLS da tabela jobs
SELECT 
    policyname,
    cmd,
    permissive,
    roles,
    qual as using_expression,
    with_check as with_check_expression
FROM pg_policies
WHERE schemaname = 'public' 
  AND tablename = 'jobs'
ORDER BY policyname;

-- 3. Verificar constraints da tabela jobs
SELECT 
    conname as constraint_name,
    contype as constraint_type,
    pg_get_constraintdef(oid) as definition
FROM pg_constraint
WHERE conrelid = 'public.jobs'::regclass
ORDER BY conname;

-- 4. Verificar se deleted_at existe especificamente
SELECT 
    CASE 
        WHEN EXISTS (
            SELECT 1 
            FROM information_schema.columns 
            WHERE table_name = 'jobs' 
              AND column_name = 'deleted_at'
              AND table_schema = 'public'
        ) 
        THEN '✅ Coluna deleted_at EXISTE'
        ELSE '❌ Coluna deleted_at NÃO EXISTE'
    END as status;

-- 5. Contar vagas por status
SELECT 
    COUNT(*) FILTER (WHERE deleted_at IS NULL AND is_active = true) as vagas_ativas,
    COUNT(*) FILTER (WHERE deleted_at IS NULL AND is_active = false) as vagas_inativas,
    COUNT(*) FILTER (WHERE deleted_at IS NOT NULL) as vagas_deletadas,
    COUNT(*) as total_vagas
FROM public.jobs;

