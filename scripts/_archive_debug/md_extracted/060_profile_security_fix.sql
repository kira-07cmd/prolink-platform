-- =====================================================
-- Extraído de: PROFILE_SECURITY_FIX.md
-- =====================================================
-- Execute este script no Supabase SQL Editor

-- Política para avatar
CREATE POLICY "Users can update own avatar only" ON profiles
    FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Política para banner
CREATE POLICY "Users can update own banner only" ON profiles
    FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Verificação de permissão
CREATE OR REPLACE FUNCTION can_edit_profile(profile_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    IF auth.uid() IS NULL THEN
        RETURN FALSE;
    END IF;
    
    IF auth.uid() = profile_id THEN
        RETURN TRUE;
    END IF;
    
    RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Atualização segura de avatar
CREATE OR REPLACE FUNCTION update_profile_avatar(
    profile_id UUID,
    new_avatar_url TEXT
)
RETURNS BOOLEAN AS $$
BEGIN
    IF NOT can_edit_profile(profile_id) THEN
        RAISE EXCEPTION 'Acesso negado: você só pode editar seu próprio perfil';
    END IF;
    
    UPDATE profiles 
    SET avatar_url = new_avatar_url, updated_at = NOW()
    WHERE id = profile_id;
    
    RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;