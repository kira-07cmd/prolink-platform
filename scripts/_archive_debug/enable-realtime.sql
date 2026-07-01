-- Script para habilitar real-time no Supabase
-- Execute este script no Supabase SQL Editor

-- Habilitar real-time para a tabela messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;

-- Habilitar real-time para a tabela conversations
ALTER PUBLICATION supabase_realtime ADD TABLE public.conversations;

-- Verificar se as tabelas estão habilitadas para real-time
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename IN ('messages', 'conversations') 
AND schemaname = 'public';

-- Verificar publicações de real-time
SELECT * FROM pg_publication_tables WHERE pubname = 'supabase_realtime';
