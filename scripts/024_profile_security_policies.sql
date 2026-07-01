-- Script para adicionar políticas de segurança para edição de perfil
-- Execute este script no Supabase SQL Editor

-- Verificar se a tabela profiles existe
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'profiles') THEN
        RAISE EXCEPTION 'Tabela profiles não existe. Execute primeiro os scripts de criação das tabelas.';
    END IF;
    
    RAISE NOTICE 'Tabela profiles verificada com sucesso.';
END $$;

-- Remover políticas existentes de UPDATE se existirem
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own avatar" ON profiles;
DROP POLICY IF EXISTS "Users can update own banner" ON profiles;

-- Criar política restritiva para UPDATE de avatar_url
CREATE POLICY "Users can update own avatar only" ON profiles
    FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Criar política restritiva para UPDATE de banner_url
CREATE POLICY "Users can update own banner only" ON profiles
    FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Criar política geral para UPDATE de outros campos (se necessário)
CREATE POLICY "Users can update own profile data" ON profiles
    FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Função para verificar se o usuário pode editar o perfil
CREATE OR REPLACE FUNCTION can_edit_profile(profile_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    -- Verificar se o usuário está autenticado
    IF auth.uid() IS NULL THEN
        RETURN FALSE;
    END IF;
    
    -- Verificar se o usuário está tentando editar seu próprio perfil
    IF auth.uid() = profile_id THEN
        RETURN TRUE;
    END IF;
    
    -- Por padrão, não permitir edição
    RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função para atualizar avatar com verificação de segurança
CREATE OR REPLACE FUNCTION update_profile_avatar(
    profile_id UUID,
    new_avatar_url TEXT
)
RETURNS BOOLEAN AS $$
BEGIN
    -- Verificar se o usuário pode editar este perfil
    IF NOT can_edit_profile(profile_id) THEN
        RAISE EXCEPTION 'Acesso negado: você só pode editar seu próprio perfil';
    END IF;
    
    -- Atualizar o avatar
    UPDATE profiles 
    SET 
        avatar_url = new_avatar_url,
        updated_at = NOW()
    WHERE id = profile_id;
    
    -- Verificar se a atualização foi bem-sucedida
    IF FOUND THEN
        RETURN TRUE;
    ELSE
        RAISE EXCEPTION 'Perfil não encontrado';
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função para atualizar banner com verificação de segurança
CREATE OR REPLACE FUNCTION update_profile_banner(
    profile_id UUID,
    new_banner_url TEXT
)
RETURNS BOOLEAN AS $$
BEGIN
    -- Verificar se o usuário pode editar este perfil
    IF NOT can_edit_profile(profile_id) THEN
        RAISE EXCEPTION 'Acesso negado: você só pode editar seu próprio perfil';
    END IF;
    
    -- Atualizar o banner
    UPDATE profiles 
    SET 
        banner_url = new_banner_url,
        updated_at = NOW()
    WHERE id = profile_id;
    
    -- Verificar se a atualização foi bem-sucedida
    IF FOUND THEN
        RETURN TRUE;
    ELSE
        RAISE EXCEPTION 'Perfil não encontrado';
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Comentários para documentação
COMMENT ON FUNCTION can_edit_profile IS 'Verifica se o usuário autenticado pode editar o perfil especificado';
COMMENT ON FUNCTION update_profile_avatar IS 'Atualiza o avatar do perfil com verificação de segurança';
COMMENT ON FUNCTION update_profile_banner IS 'Atualiza o banner do perfil com verificação de segurança';

-- Teste das funções (opcional - descomente para testar)
-- SELECT can_edit_profile(auth.uid()); -- Deve retornar TRUE para o próprio usuário
-- SELECT can_edit_profile('00000000-0000-0000-0000-000000000000'::UUID); -- Deve retornar FALSE para outros usuários

-- Verificar políticas criadas
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'profiles' 
ORDER BY policyname;
