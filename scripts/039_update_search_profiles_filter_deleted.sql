-- =====================================================
-- ATUALIZAR FUNÇÃO search_profiles PARA FILTRAR USUÁRIOS DELETADOS
-- =====================================================
-- Execute este script no Supabase SQL Editor

-- Remover função existente se houver
DROP FUNCTION IF EXISTS search_profiles(TEXT);

-- Criar nova função que filtra apenas usuários com email confirmado E não deletados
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
        AND p.deleted_at IS NULL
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
-- VERIFICAÇÃO E TESTE
-- =====================================================

-- Verificar quantos usuários têm email confirmado e não estão deletados
SELECT 
    'USUÁRIOS ATIVOS COM EMAIL CONFIRMADO' as info,
    COUNT(*) as total
FROM profiles p
INNER JOIN auth.users au ON p.id = au.id
WHERE au.email_confirmed_at IS NOT NULL
    AND p.deleted_at IS NULL;

-- Testar função de busca
SELECT 'TESTE: Busca por usuários ativos com email confirmado' as info;
SELECT * FROM search_profiles('test') LIMIT 5;

SELECT '✅ Função search_profiles atualizada com sucesso para filtrar usuários deletados!' as resultado;

