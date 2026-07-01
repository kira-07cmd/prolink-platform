-- =====================================================
-- FILTRO DE EMAIL CONFIRMADO PARA BUSCA E SUGESTÕES
-- =====================================================
-- Execute este script no Supabase SQL Editor

-- =====================================================
-- 1. ATUALIZAR FUNÇÃO search_profiles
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
-- 2. CRIAR FUNÇÃO PARA SUGESTÕES COM EMAIL CONFIRMADO
-- =====================================================

-- Função para buscar sugestões apenas de usuários com email confirmado
CREATE OR REPLACE FUNCTION get_suggestions_with_confirmed_email(user_id UUID, limit_count INTEGER DEFAULT 10)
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
-- 3. CRIAR FUNÇÃO PARA BUSCA DE USUÁRIOS NO CHAT
-- =====================================================

-- Função para buscar usuários para chat apenas com email confirmado
CREATE OR REPLACE FUNCTION search_users_for_chat(search_term TEXT, current_user_id UUID, limit_count INTEGER DEFAULT 10)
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

-- Testar função de busca
SELECT 'TESTE: Busca por usuários com email confirmado' as info;
SELECT * FROM search_profiles('test') LIMIT 5;

-- Testar função de sugestões
SELECT 'TESTE: Sugestões com email confirmado' as info;
SELECT * FROM get_suggestions_with_confirmed_email('00000000-0000-0000-0000-000000000000'::UUID, 5);

SELECT '✅ Script executado com sucesso!' as resultado;
