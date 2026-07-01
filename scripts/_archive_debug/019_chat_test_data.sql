-- Script para inserir dados de teste para o chat
-- Execute apenas se necessário para testar a funcionalidade

-- Verificar se existem perfis para testar
SELECT 
  id,
  full_name,
  company_name,
  account_type
FROM public.profiles 
WHERE account_type = 'personal'
LIMIT 3;

-- Se não houver perfis suficientes, criar alguns de teste
-- (Descomente as linhas abaixo se necessário)

/*
INSERT INTO public.profiles (
  id,
  full_name,
  email,
  account_type,
  created_at,
  updated_at
) VALUES 
  (
    gen_random_uuid(),
    'João Silva',
    'joao.silva@teste.com',
    'personal',
    now(),
    now()
  ),
  (
    gen_random_uuid(),
    'Maria Santos',
    'maria.santos@teste.com',
    'personal',
    now(),
    now()
  ),
  (
    gen_random_uuid(),
    'Tech Corp',
    'contato@techcorp.com',
    'company',
    now(),
    now()
  )
ON CONFLICT (email) DO NOTHING;
*/

-- Verificar se as tabelas de chat existem
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'conversations') THEN
    RAISE NOTICE 'Tabela conversations não existe. Execute o script 007_create_conversations.sql primeiro.';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'messages') THEN
    RAISE NOTICE 'Tabela messages não existe. Execute o script 008_create_messages.sql primeiro.';
  END IF;
END $$;

-- Verificar políticas RLS
SELECT 
  tablename,
  policyname,
  cmd
FROM pg_policies 
WHERE schemaname = 'public' 
  AND tablename IN ('conversations', 'messages')
ORDER BY tablename, policyname;
