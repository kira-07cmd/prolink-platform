-- =====================================================
-- SCRIPT DE TESTE PARA VERIFICAR QUERIES COM company_name
-- =====================================================
-- Execute este script no Supabase SQL Editor após executar o script de correção

-- Teste 1: Verificar se a coluna company_name existe
SELECT 
    'Teste 1: Verificação da coluna company_name' as teste,
    CASE 
        WHEN EXISTS (
            SELECT FROM information_schema.columns 
            WHERE table_name = 'profiles' 
            AND column_name = 'company_name' 
            AND table_schema = 'public'
        ) THEN '✅ SUCESSO: Coluna company_name existe'
        ELSE '❌ ERRO: Coluna company_name não existe'
    END as resultado;

-- Teste 2: Verificar estrutura completa da tabela
SELECT 
    'Teste 2: Estrutura da tabela profiles' as teste,
    string_agg(column_name, ', ' ORDER BY ordinal_position) as colunas_existentes
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND table_schema = 'public';

-- Teste 3: Testar query de busca por nome da empresa
SELECT 
    'Teste 3: Query de busca por empresa' as teste,
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE company_name IS NOT NULL 
            LIMIT 1
        ) THEN '✅ SUCESSO: Query de busca por empresa funciona'
        ELSE '⚠️ AVISO: Nenhum perfil empresarial encontrado (normal se não houver dados)'
    END as resultado;

-- Teste 4: Testar query de busca por nome completo
SELECT 
    'Teste 4: Query de busca por nome' as teste,
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE full_name IS NOT NULL 
            LIMIT 1
        ) THEN '✅ SUCESSO: Query de busca por nome funciona'
        ELSE '⚠️ AVISO: Nenhum perfil pessoal encontrado (normal se não houver dados)'
    END as resultado;

-- Teste 5: Verificar se RLS está funcionando
SELECT 
    'Teste 5: Verificação do RLS' as teste,
    CASE 
        WHEN EXISTS (
            SELECT FROM pg_class 
            WHERE relname = 'profiles' 
            AND relrowsecurity = true
        ) THEN '✅ SUCESSO: RLS está habilitado'
        ELSE '❌ ERRO: RLS não está habilitado'
    END as resultado;

-- Teste 6: Verificar políticas RLS
SELECT 
    'Teste 6: Políticas RLS' as teste,
    count(*) as total_politicas,
    string_agg(policyname, ', ') as politicas_existentes
FROM pg_policies 
WHERE tablename = 'profiles';

-- Teste 7: Testar query complexa (similar à do feed-header.tsx)
SELECT 
    'Teste 7: Query complexa de busca' as teste,
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE (
                full_name ILIKE '%test%' 
                OR company_name ILIKE '%test%'
            )
            LIMIT 1
        ) THEN '✅ SUCESSO: Query complexa funciona'
        ELSE '⚠️ AVISO: Query complexa não retornou resultados (normal se não houver dados)'
    END as resultado;

-- Teste 8: Verificar índices de busca
SELECT 
    'Teste 8: Índices de busca' as teste,
    count(*) as total_indices,
    string_agg(indexname, ', ') as indices_existentes
FROM pg_indexes 
WHERE tablename = 'profiles' 
AND (indexname LIKE '%search%' OR indexname LIKE '%ilike%');

-- Teste 9: Simular query do componente feed-header
-- Este teste simula exatamente a query que está falhando
DO $$
DECLARE
    test_result RECORD;
    error_occurred BOOLEAN := FALSE;
    error_message TEXT;
BEGIN
    BEGIN
        -- Simular a query exata do feed-header.tsx
        SELECT 
            id, 
            full_name, 
            company_name, 
            account_type, 
            avatar_url
        INTO test_result
        FROM public.profiles 
        WHERE company_name ILIKE '%test%'
        LIMIT 1;
        
        RAISE NOTICE 'Teste 9: ✅ SUCESSO - Query do feed-header funciona corretamente';
        
    EXCEPTION 
        WHEN OTHERS THEN
            error_occurred := TRUE;
            error_message := SQLERRM;
            RAISE NOTICE 'Teste 9: ❌ ERRO - Query do feed-header falhou: %', error_message;
    END;
END $$;

-- Teste 10: Verificar se a função search_profiles existe
SELECT 
    'Teste 10: Função search_profiles' as teste,
    CASE 
        WHEN EXISTS (
            SELECT FROM information_schema.routines 
            WHERE routine_name = 'search_profiles' 
            AND routine_schema = 'public'
        ) THEN '✅ SUCESSO: Função search_profiles existe'
        ELSE '⚠️ AVISO: Função search_profiles não existe (será criada pelo script 029)'
    END as resultado;

-- Resumo final
SELECT 
    'RESUMO FINAL' as status,
    'Execute todos os testes acima para verificar se o problema foi resolvido' as instrucao;
