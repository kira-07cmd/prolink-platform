-- Script para corrigir e habilitar real-time no chat
-- Execute este script no Supabase SQL Editor

-- 1. Verificar se as tabelas existem
SELECT 
    schemaname, 
    tablename, 
    rowsecurity 
FROM pg_tables 
WHERE tablename IN ('messages', 'conversations') 
AND schemaname = 'public';

-- 2. Habilitar real-time para messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;

-- 3. Habilitar real-time para conversations  
ALTER PUBLICATION supabase_realtime ADD TABLE public.conversations;

-- 4. Verificar se as tabelas estão na publicação
SELECT 
    schemaname, 
    tablename 
FROM pg_publication_tables 
WHERE pubname = 'supabase_realtime' 
AND tablename IN ('messages', 'conversations');

-- 5. Verificar se RLS está habilitado
SELECT 
    schemaname, 
    tablename, 
    rowsecurity 
FROM pg_tables 
WHERE tablename IN ('messages', 'conversations') 
AND schemaname = 'public';

-- 6. Testar inserção de mensagem (substitua os IDs pelos reais)
-- Primeiro, vamos ver se existem conversas
SELECT 
    c.id as conversation_id,
    c.participant_1_id,
    c.participant_2_id,
    p1.full_name as participant_1_name,
    p2.full_name as participant_2_name
FROM public.conversations c
LEFT JOIN public.profiles p1 ON c.participant_1_id = p1.id
LEFT JOIN public.profiles p2 ON c.participant_2_id = p2.id
ORDER BY c.created_at DESC
LIMIT 5;

-- 7. Verificar mensagens existentes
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
