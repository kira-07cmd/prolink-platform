-- =====================================================
-- CORREÇÃO: RELAÇÃO ENTRE PROFILES E AUTH_USERS
-- =====================================================
-- Execute este script no Supabase SQL Editor

-- =====================================================
-- 1. FUNÇÃO PARA BUSCAR SUGESTÕES COM EMAIL CONFIRMADO
-- =====================================================

CREATE OR REPLACE FUNCTION get_suggestions_with_confirmed_email(
    user_id UUID, 
    limit_count INTEGER DEFAULT 10
)
RETURNS TABLE (
    id UUID,
    full_name TEXT,
    company_name TEXT,
    account_type TEXT,
    avatar_url TEXT,
    bio TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        p.id,
        p.full_name,
        p.company_name,
        p.account_type,
        p.avatar_url,
        p.bio
    FROM profiles p
    INNER JOIN auth.users au ON p.id = au.id
    WHERE 
        au.email_confirmed_at IS NOT NULL
        AND p.id != user_id
        AND p.id NOT IN (
            SELECT following_id 
            FROM connections 
            WHERE follower_id = user_id
        )
    ORDER BY p.created_at DESC
    LIMIT limit_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- 2. FUNÇÃO PARA BUSCAR USUÁRIOS NO CHAT COM EMAIL CONFIRMADO
-- =====================================================

CREATE OR REPLACE FUNCTION search_users_for_chat(
    search_term TEXT, 
    current_user_id UUID, 
    limit_count INTEGER DEFAULT 10
)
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
        AND p.id != current_user_id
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
    LIMIT limit_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- 3. FUNÇÃO PARA BUSCAR USUÁRIOS SIMILARES COM EMAIL CONFIRMADO
-- =====================================================

CREATE OR REPLACE FUNCTION get_similar_users_with_confirmed_email(
    user_id UUID,
    user_interests TEXT[],
    limit_count INTEGER DEFAULT 10
)
RETURNS TABLE (
    id UUID,
    full_name TEXT,
    company_name TEXT,
    account_type TEXT,
    avatar_url TEXT,
    bio TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        p.id,
        p.full_name,
        p.company_name,
        p.account_type,
        p.avatar_url,
        p.bio
    FROM profiles p
    INNER JOIN auth.users au ON p.id = au.id
    WHERE 
        au.email_confirmed_at IS NOT NULL
        AND p.id != user_id
        AND p.interests && user_interests
    ORDER BY p.created_at DESC
    LIMIT limit_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- 4. VERIFICAÇÃO E TESTE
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

-- Testar função de sugestões
SELECT 'TESTE: Sugestões com email confirmado' as info;
SELECT * FROM get_suggestions_with_confirmed_email('00000000-0000-0000-0000-000000000000'::UUID, 5);

-- Testar função de busca para chat
SELECT 'TESTE: Busca para chat com email confirmado' as info;
SELECT * FROM search_users_for_chat('test', '00000000-0000-0000-0000-000000000000'::UUID, 5);

SELECT '✅ Script executado com sucesso!' as resultado;
