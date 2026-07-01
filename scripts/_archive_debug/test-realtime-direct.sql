-- Script para testar real-time diretamente
-- Execute este script no Supabase SQL Editor

-- 1. Verificar se real-time está funcionando
-- Primeiro, vamos ver se existem conversas
SELECT 
    c.id as conversation_id,
    c.participant_1_id,
    c.participant_2_id,
    c.last_message_at,
    p1.full_name as participant_1_name,
    p2.full_name as participant_2_name
FROM public.conversations c
LEFT JOIN public.profiles p1 ON c.participant_1_id = p1.id
LEFT JOIN public.profiles p2 ON c.participant_2_id = p2.id
ORDER BY c.created_at DESC
LIMIT 3;

-- 2. Se não existirem conversas, vamos criar uma de teste
-- (Substitua os IDs pelos IDs reais dos usuários)
DO $$
DECLARE
    user1_id UUID;
    user2_id UUID;
    test_conversation_id UUID;
BEGIN
    -- Pegar dois usuários diferentes
    SELECT id INTO user1_id 
    FROM public.profiles 
    WHERE id != (SELECT id FROM public.profiles LIMIT 1)
    LIMIT 1;
    
    SELECT id INTO user2_id 
    FROM public.profiles 
    WHERE id != user1_id 
    LIMIT 1;
    
    -- Se encontrou usuários, criar conversa de teste
    IF user1_id IS NOT NULL AND user2_id IS NOT NULL THEN
        -- Verificar se já existe conversa entre eles
        SELECT id INTO test_conversation_id
        FROM public.conversations
        WHERE (participant_1_id = user1_id AND participant_2_id = user2_id)
           OR (participant_1_id = user2_id AND participant_2_id = user1_id);
        
        -- Se não existe, criar
        IF test_conversation_id IS NULL THEN
            INSERT INTO public.conversations (participant_1_id, participant_2_id)
            VALUES (user1_id, user2_id)
            RETURNING id INTO test_conversation_id;
            
            RAISE NOTICE '✅ Conversa de teste criada: %', test_conversation_id;
        ELSE
            RAISE NOTICE 'ℹ️ Conversa já existe: %', test_conversation_id;
        END IF;
        
        -- Inserir mensagem de teste
        INSERT INTO public.messages (conversation_id, sender_id, content)
        VALUES (test_conversation_id, user1_id, 'Mensagem de teste para real-time - ' || now()::text);
        
        RAISE NOTICE '✅ Mensagem de teste inserida na conversa: %', test_conversation_id;
        
    ELSE
        RAISE NOTICE '❌ Não foi possível encontrar usuários para teste';
    END IF;
END $$;

-- 3. Verificar se a mensagem foi inserida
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
LIMIT 3;
