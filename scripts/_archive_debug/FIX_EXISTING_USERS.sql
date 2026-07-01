-- =====================================================
-- CORREÇÃO DE USUÁRIOS EXISTENTES SEM PERFIL
-- =====================================================
-- Este script cria perfis para usuários que já existem
-- mas não têm perfil na tabela profiles
-- Execute este script DEPOIS de executar FIX_PROFILE_TRIGGER.sql

-- Listar usuários sem perfil
SELECT 
  u.id,
  u.email,
  u.created_at,
  u.raw_user_meta_data->>'full_name' as full_name,
  u.raw_user_meta_data->>'account_type' as account_type
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.id
WHERE p.id IS NULL
  AND u.email_confirmed_at IS NOT NULL;

-- Criar perfis para usuários existentes que não têm perfil
INSERT INTO public.profiles (
  id,
  email,
  account_type,
  full_name,
  company_name,
  created_at,
  updated_at
)
SELECT 
  u.id,
  u.email,
  COALESCE(u.raw_user_meta_data->>'account_type', 'personal') as account_type,
  -- Para contas pessoais, usa full_name
  CASE 
    WHEN COALESCE(u.raw_user_meta_data->>'account_type', 'personal') = 'personal' 
    THEN COALESCE(u.raw_user_meta_data->>'full_name', 'Usuário')
    ELSE NULL
  END as full_name,
  -- Para contas empresariais, usa full_name como company_name
  CASE 
    WHEN COALESCE(u.raw_user_meta_data->>'account_type', 'personal') = 'company' 
    THEN COALESCE(u.raw_user_meta_data->>'full_name', 'Empresa')
    ELSE NULL
  END as company_name,
  u.created_at,
  NOW()
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.id
WHERE p.id IS NULL
  AND u.email_confirmed_at IS NOT NULL
ON CONFLICT (id) DO NOTHING;

-- Verificar resultados
SELECT 
  COUNT(*) as total_profiles_criados
FROM public.profiles;

-- Verificar se ainda há usuários sem perfil
SELECT 
  COUNT(*) as usuarios_sem_perfil
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.id
WHERE p.id IS NULL
  AND u.email_confirmed_at IS NOT NULL;

-- Mensagem de sucesso
DO $$
DECLARE
  perfis_criados INT;
BEGIN
  SELECT COUNT(*) INTO perfis_criados
  FROM public.profiles;
  
  RAISE NOTICE '✓ Perfis criados para usuários existentes!';
  RAISE NOTICE 'Total de perfis no sistema: %', perfis_criados;
END $$;

