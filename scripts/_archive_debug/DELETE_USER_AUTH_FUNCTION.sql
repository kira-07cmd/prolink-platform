-- Função para deletar usuário do Supabase Auth
-- Execute este SQL no Supabase para criar a função

CREATE OR REPLACE FUNCTION delete_user_auth(user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Deletar usuário da tabela auth.users
  DELETE FROM auth.users WHERE id = user_id;
  
  -- Retornar true se deletou com sucesso
  RETURN FOUND;
END;
$$;

-- Dar permissão para usuários autenticados
GRANT EXECUTE ON FUNCTION delete_user_auth(UUID) TO authenticated;

-- Testar a função (opcional)
-- SELECT delete_user_auth('user-id-aqui');

SELECT '🎉 Função delete_user_auth criada com sucesso!' as resultado;
