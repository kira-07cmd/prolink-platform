-- LIMPAR CONTA EXCLUÍDA COMPLETAMENTE
-- Execute este SQL no Supabase para limpar todos os resquícios

-- 1. Verificar se há usuários órfãos (sem perfil)
SELECT 
    'USUÁRIOS ÓRFÃOS' as info,
    au.id,
    au.email,
    au.created_at,
    au.email_confirmed_at
FROM auth.users au
LEFT JOIN public.profiles p ON au.id = p.id
WHERE p.id IS NULL;

-- 2. Deletar usuários órfãos do Auth
DELETE FROM auth.users 
WHERE id NOT IN (SELECT id FROM public.profiles);

-- 3. Verificar usuários com email não confirmado há mais de 1 hora
SELECT 
    'USUÁRIOS NÃO CONFIRMADOS' as info,
    au.id,
    au.email,
    au.created_at,
    au.email_confirmed_at,
    EXTRACT(EPOCH FROM (NOW() - au.created_at))/3600 as horas_sem_confirmar
FROM auth.users au
WHERE au.email_confirmed_at IS NULL
  AND au.created_at < NOW() - INTERVAL '1 hour';

-- 4. Deletar usuários não confirmados há mais de 1 hora
DELETE FROM auth.users 
WHERE email_confirmed_at IS NULL
  AND created_at < NOW() - INTERVAL '1 hour';

-- 5. Verificar usuários órfãos em outras tabelas
SELECT 
    'POSTS ÓRFÃOS' as info,
    COUNT(*) as quantidade
FROM public.posts p
LEFT JOIN auth.users au ON p.author_id = au.id
WHERE au.id IS NULL;

SELECT 
    'CONEXÕES ÓRFÃS' as info,
    COUNT(*) as quantidade
FROM public.connections c
LEFT JOIN auth.users au ON c.follower_id = au.id OR c.following_id = au.id
WHERE au.id IS NULL;

SELECT 
    'CANDIDATURAS ÓRFÃS' as info,
    COUNT(*) as quantidade
FROM public.applications a
LEFT JOIN auth.users au ON a.applicant_id = au.id
WHERE au.id IS NULL;

-- 6. Limpar dados órfãos
DELETE FROM public.posts 
WHERE author_id NOT IN (SELECT id FROM auth.users);

DELETE FROM public.connections 
WHERE follower_id NOT IN (SELECT id FROM auth.users)
   OR following_id NOT IN (SELECT id FROM auth.users);

DELETE FROM public.applications 
WHERE applicant_id NOT IN (SELECT id FROM auth.users);

DELETE FROM public.jobs 
WHERE company_id NOT IN (SELECT id FROM auth.users);

DELETE FROM public.likes 
WHERE user_id NOT IN (SELECT id FROM auth.users);

DELETE FROM public.comments 
WHERE author_id NOT IN (SELECT id FROM auth.users);

DELETE FROM public.conversations 
WHERE participant_1_id NOT IN (SELECT id FROM auth.users)
   OR participant_2_id NOT IN (SELECT id FROM auth.users);

DELETE FROM public.messages 
WHERE sender_id NOT IN (SELECT id FROM auth.users);

DELETE FROM public.certificates 
WHERE user_id NOT IN (SELECT id FROM auth.users);

DELETE FROM public.experiences 
WHERE user_id NOT IN (SELECT id FROM auth.users);

DELETE FROM public.user_skills 
WHERE user_id NOT IN (SELECT id FROM auth.users);

-- 7. Verificar resultado final
SELECT 
    'RESULTADO FINAL' as info,
    COUNT(*) as usuarios_auth,
    (SELECT COUNT(*) FROM public.profiles) as perfis
FROM auth.users;

SELECT '🎉 Limpeza completa realizada!' as resultado;
