-- =====================================================
-- Extraído de: SEARCH_FIX.md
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
        p.id, p.full_name, p.company_name, p.account_type, p.avatar_url
    FROM profiles p
    WHERE 
        LOWER(p.full_name) LIKE LOWER('%' || search_term || '%')
        OR LOWER(p.company_name) LIKE LOWER('%' || search_term || '%')
    ORDER BY 
        CASE 
            WHEN LOWER(p.full_name) LIKE LOWER(search_term || '%') THEN 1
            WHEN LOWER(p.company_name) LIKE LOWER(search_term || '%') THEN 1
            ELSE 2
        END,
        p.full_name, p.company_name
    LIMIT 10;
END;
$$ LANGUAGE plpgsql;

-- Índices para busca case-insensitive
CREATE INDEX idx_profiles_full_name_ilike ON profiles (lower(full_name));
CREATE INDEX idx_profiles_company_name_ilike ON profiles (lower(company_name));

-- Índices para busca full-text (opcional)
CREATE INDEX idx_profiles_full_name_search ON profiles USING gin (to_tsvector('portuguese', full_name));
CREATE INDEX idx_profiles_company_name_search ON profiles USING gin (to_tsvector('portuguese', company_name));