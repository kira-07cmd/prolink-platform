-- =====================================================
-- CORREÇÃO DO TRIGGER DE CRIAÇÃO DE PERFIL
-- =====================================================
-- Este script corrige o trigger para criar perfis automaticamente
-- pegando o account_type dos metadados do usuário
-- Execute este script no Supabase SQL Editor

-- Remover trigger antigo
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Remover função antiga
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Criar nova função corrigida
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    email,
    account_type,
    full_name,
    company_name
  )
  VALUES (
    NEW.id,
    NEW.email,
    -- Pega account_type dos metadados, usa 'personal' como fallback
    COALESCE(NEW.raw_user_meta_data->>'account_type', 'personal'),
    -- Para contas pessoais, usa full_name
    CASE 
      WHEN COALESCE(NEW.raw_user_meta_data->>'account_type', 'personal') = 'personal' 
      THEN COALESCE(NEW.raw_user_meta_data->>'full_name', 'Usuário')
      ELSE NULL
    END,
    -- Para contas empresariais, usa full_name como company_name
    CASE 
      WHEN COALESCE(NEW.raw_user_meta_data->>'account_type', 'personal') = 'company' 
      THEN COALESCE(NEW.raw_user_meta_data->>'full_name', 'Empresa')
      ELSE NULL
    END
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    account_type = EXCLUDED.account_type,
    full_name = EXCLUDED.full_name,
    company_name = EXCLUDED.company_name;

  RETURN NEW;
END;
$$;

-- Criar trigger novamente
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Verificar se o trigger foi criado corretamente
SELECT 
  tgname AS trigger_name,
  proname AS function_name,
  tgenabled AS enabled
FROM pg_trigger t
JOIN pg_proc p ON t.tgfoid = p.oid
WHERE tgname = 'on_auth_user_created';

-- Mensagem de sucesso
DO $$
BEGIN
  RAISE NOTICE 'Trigger de criação de perfil corrigido com sucesso!';
  RAISE NOTICE 'Agora o perfil será criado automaticamente com o account_type correto.';
END $$;

