-- Script para verificar status do real-time
-- Execute este script no Supabase SQL Editor

-- 1. Verificar se as tabelas estão na publicação real-time
SELECT 
    schemaname, 
    tablename 
FROM pg_publication_tables 
WHERE pubname = 'supabase_realtime' 
AND tablename IN ('messages', 'conversations')
ORDER BY tablename;

-- 2. Verificar se RLS está habilitado nas tabelas
SELECT 
    schemaname, 
    tablename, 
    rowsecurity as rls_enabled
FROM pg_tables 
WHERE tablename IN ('messages', 'conversations') 
AND schemaname = 'public'
ORDER BY tablename;

-- 3. Verificar políticas RLS para messages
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
WHERE tablename = 'messages' 
AND schemaname = 'public'
ORDER BY policyname;

-- 4. Verificar políticas RLS para conversations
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
WHERE tablename = 'conversations' 
AND schemaname = 'public'
ORDER BY policyname;

-- 5. Verificar se existem conversas
SELECT 
    COUNT(*) as total_conversations,
    COUNT(CASE WHEN last_message_at IS NOT NULL THEN 1 END) as conversations_with_messages
FROM public.conversations;

-- 6. Verificar se existem mensagens
SELECT 
    COUNT(*) as total_messages,
    COUNT(CASE WHEN is_read = false THEN 1 END) as unread_messages
FROM public.messages;

-- 7. Verificar últimas mensagens (para debug)
SELECT 
    m.id,
    m.conversation_id,
    m.sender_id,
    m.content,
    m.created_at,
    p.full_name as sender_name
FROM public.messages m
LEFT JOIN public.profiles p ON m.sender_id = p.id
ORDER BY m.created_at DESC
LIMIT 5;
