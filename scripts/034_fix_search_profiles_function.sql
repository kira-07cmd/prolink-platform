-- =====================================================
-- CORREÇÃO: FUNÇÃO search_profiles PARA FILTRAR EMAIL CONFIRMADO
-- =====================================================
-- Execute este script no Supabase SQL Editor

-- =====================================================
-- 1. REMOVER FUNÇÃO EXISTENTE E CRIAR NOVA
-- =====================================================

-- Remover função existente se houver
DROP FUNCTION IF EXISTS search_profiles(TEXT);

-- Criar nova função que filtra apenas usuários com email confirmado
CREATE OR REPLACE FUNCTION search_profiles(search_term TEXT)
RETURNS TABLE (
    id UUID,
    full_name TEXT,
    company_name TEXT,
    account_type TEXT,
    avatar_url TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        p.id, 
        p.full_name, 
        p.company_name, 
        p.account_type, 
        p.avatar_url
    FROM profiles p
    INNER JOIN auth.users au ON p.id = au.id
    WHERE 
        au.email_confirmed_at IS NOT NULL
        AND (
            LOWER(p.full_name) LIKE LOWER('%' || search_term || '%')
            OR LOWER(p.company_name) LIKE LOWER('%' || search_term || '%')
        )
    ORDER BY 
        CASE 
            WHEN LOWER(p.full_name) LIKE LOWER(search_term || '%') THEN 1
            WHEN LOWER(p.company_name) LIKE LOWER(search_term || '%') THEN 1
            ELSE 2
        END,
        p.full_name, p.company_name
    LIMIT 10;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- 2. VERIFICAÇÃO E TESTE
-- =====================================================

-- Verificar quantos usuários têm email confirmado
SELECT 
    'USUÁRIOS COM EMAIL CONFIRMADO' as info,
    COUNT(*) as total
FROM auth.users 
WHERE email_confirmed_at IS NOT NULL;

-- Verificar quantos usuários NÃO têm email confirmado
SELECT 
    'USUÁRIOS SEM EMAIL CONFIRMADO' as info,
    COUNT(*) as total
FROM auth.users 
WHERE email_confirmed_at IS NULL;

-- Testar função de busca
SELECT 'TESTE: Busca por usuários com email confirmado' as info;
SELECT * FROM search_profiles('test') LIMIT 5;

-- Verificar se a função está funcionando corretamente
SELECT 
    'VERIFICAÇÃO DA FUNÇÃO' as info,
    COUNT(*) as resultados_com_email_confirmado
FROM search_profiles('test');

SELECT '✅ Função search_profiles atualizada com sucesso!' as resultado;
