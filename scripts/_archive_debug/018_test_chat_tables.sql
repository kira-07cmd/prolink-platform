-- Script para testar se as tabelas de chat existem e funcionam

-- Verificar se as tabelas existem
SELECT 
  table_name,
  table_type
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_name IN ('conversations', 'messages')
ORDER BY table_name;

-- Verificar estrutura da tabela conversations
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'conversations'
ORDER BY ordinal_position;

-- Verificar estrutura da tabela messages
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'messages'
ORDER BY ordinal_position;

-- Verificar políticas RLS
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
WHERE schemaname = 'public' 
  AND tablename IN ('conversations', 'messages')
ORDER BY tablename, policyname;

-- Verificar se há dados de teste
SELECT 'conversations' as table_name, count(*) as row_count FROM public.conversations
UNION ALL
SELECT 'messages' as table_name, count(*) as row_count FROM public.messages;

-- Verificar se há perfis para testar
SELECT 
  id,
  full_name,
  company_name,
  account_type,
  created_at
FROM public.profiles 
ORDER BY created_at DESC 
LIMIT 5;
