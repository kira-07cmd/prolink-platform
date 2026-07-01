-- LIMPAR EMAIL ESPECÍFICO
-- Execute este SQL no Supabase para limpar um email específico
-- Substitua 'seu-email@exemplo.com' pelo email que você quer limpar

-- 1. Verificar usuário com email específico
SELECT 
    'USUÁRIO ENCONTRADO' as info,
    au.id,
    au.email,
    au.created_at,
    au.email_confirmed_at,
    au.last_sign_in_at
FROM auth.users au
WHERE au.email = 'seu-email@exemplo.com';

-- 2. Deletar usuário específico do Auth
DELETE FROM auth.users 
WHERE email = 'seu-email@exemplo.com';

-- 3. Verificar se foi deletado
SELECT 
    'VERIFICAÇÃO' as info,
    COUNT(*) as usuarios_com_este_email
FROM auth.users 
WHERE email = 'seu-email@exemplo.com';

-- 4. Limpar dados órfãos deste usuário (se houver)
-- (Os dados já devem ter sido deletados pela função de exclusão)

SELECT '🎉 Email limpo com sucesso!' as resultado;
