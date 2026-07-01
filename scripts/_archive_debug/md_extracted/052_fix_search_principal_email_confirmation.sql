-- =====================================================
-- Extraído de: FIX_SEARCH_PRINCIPAL_EMAIL_CONFIRMATION.md
-- =====================================================
-- Execute este script no Supabase SQL Editor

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
        au.email_confirmed_at IS NOT NULL  -- ✅ FILTRO ADICIONADO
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