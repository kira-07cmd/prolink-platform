-- Função para deletar usuário do Supabase Auth
-- Execute este SQL no Supabase para criar a função

-- 1. Criar função que deleta do auth.users
CREATE OR REPLACE FUNCTION delete_auth_user(user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    -- Deletar usuário da tabela auth.users
    DELETE FROM auth.users WHERE id = user_id;
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    
    -- Log para debug
    RAISE NOTICE 'Usuário % deletado do auth.users. Linhas afetadas: %', user_id, deleted_count;
    
    -- Retornar true se deletou pelo menos 1 linha
    RETURN deleted_count > 0;
END;
$$;

-- 2. Dar permissão para usuários autenticados
GRANT EXECUTE ON FUNCTION delete_auth_user(UUID) TO authenticated;

-- 3. Testar a função (opcional - descomente e substitua o ID)
-- SELECT delete_auth_user('user-id-aqui');

-- 4. Verificar se a função foi criada
SELECT 
    'FUNÇÃO CRIADA' as status,
    routine_name,
    routine_type
FROM information_schema.routines
WHERE routine_name = 'delete_auth_user'
  AND routine_schema = 'public';

SELECT '🎉 Função delete_auth_user criada com sucesso!' as resultado;
