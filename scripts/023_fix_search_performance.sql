-- Script para melhorar a performance da busca
-- Execute este script no Supabase SQL Editor

-- Verificar se a tabela profiles existe e tem os campos necessários
DO $$
BEGIN
    -- Verificar se a tabela profiles existe
    IF NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'profiles') THEN
        RAISE EXCEPTION 'Tabela profiles não existe. Execute primeiro os scripts de criação das tabelas.';
    END IF;
    
    -- Verificar se os campos necessários existem
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'full_name') THEN
        RAISE EXCEPTION 'Campo full_name não existe na tabela profiles.';
    END IF;
    
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'company_name') THEN
        RAISE EXCEPTION 'Campo company_name não existe na tabela profiles.';
    END IF;
    
    RAISE NOTICE 'Tabela profiles e campos verificados com sucesso.';
END $$;

-- Criar índices para melhorar a performance da busca
-- Índice para busca por nome completo (case insensitive)
CREATE INDEX IF NOT EXISTS idx_profiles_full_name_search 
ON profiles USING gin (to_tsvector('portuguese', full_name));

-- Índice para busca por nome da empresa (case insensitive)
CREATE INDEX IF NOT EXISTS idx_profiles_company_name_search 
ON profiles USING gin (to_tsvector('portuguese', company_name));

-- Índices simples para ilike (mais compatíveis)
CREATE INDEX IF NOT EXISTS idx_profiles_full_name_ilike 
ON profiles (lower(full_name));

CREATE INDEX IF NOT EXISTS idx_profiles_company_name_ilike 
ON profiles (lower(company_name));

-- Função para busca de perfis com melhor performance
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
    WHERE 
        LOWER(p.full_name) LIKE LOWER('%' || search_term || '%')
        OR LOWER(p.company_name) LIKE LOWER('%' || search_term || '%')
    ORDER BY 
        CASE 
            WHEN LOWER(p.full_name) LIKE LOWER(search_term || '%') THEN 1
            WHEN LOWER(p.company_name) LIKE LOWER(search_term || '%') THEN 1
            ELSE 2
        END,
        p.full_name,
        p.company_name
    LIMIT 10;
END;
$$ LANGUAGE plpgsql;

-- Comentários para documentação
COMMENT ON FUNCTION search_profiles IS 'Função para buscar perfis com melhor performance e ordenação';
COMMENT ON INDEX idx_profiles_full_name_search IS 'Índice para busca full-text em nomes completos';
COMMENT ON INDEX idx_profiles_company_name_search IS 'Índice para busca full-text em nomes de empresas';
COMMENT ON INDEX idx_profiles_full_name_ilike IS 'Índice para busca case-insensitive em nomes completos';
COMMENT ON INDEX idx_profiles_company_name_ilike IS 'Índice para busca case-insensitive em nomes de empresas';

-- Teste da função (opcional - descomente para testar)
-- SELECT * FROM search_profiles('teste');
