-- =====================================================
-- Extraído de: CORRECAO_LOGIN_APOS_CONFIRMACAO.md
-- =====================================================
-- Execute este script no Supabase SQL Editor

-- Verificar se o trigger existe
SELECT 
  tgname AS trigger_name,
  proname AS function_name,
  tgenabled AS enabled
FROM pg_trigger t
JOIN pg_proc p ON t.tgfoid = p.oid
WHERE tgname = 'on_auth_user_created';

-- Verificar perfis criados
SELECT 
  id,
  email,
  account_type,
  full_name,
  company_name,
  created_at
FROM public.profiles
ORDER BY created_at DESC
LIMIT 10;

-- Verificar se há usuários sem perfil
SELECT 
  u.id,
  u.email,
  u.email_confirmed_at,
  p.id as profile_id
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.id
WHERE p.id IS NULL
  AND u.email_confirmed_at IS NOT NULL;