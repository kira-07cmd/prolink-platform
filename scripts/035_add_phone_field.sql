-- =====================================================
-- ADICIONAR CAMPO PHONE À TABELA PROFILES
-- =====================================================
-- Execute este script no Supabase SQL Editor

-- Adicionar coluna phone se não existir
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'phone' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN phone text;
        RAISE NOTICE 'Coluna phone adicionada à tabela profiles.';
    ELSE
        RAISE NOTICE 'Coluna phone já existe na tabela profiles.';
    END IF;
END $$;

-- Criar índice para busca por telefone (opcional)
CREATE INDEX IF NOT EXISTS profiles_phone_idx ON public.profiles(phone) WHERE phone IS NOT NULL;

-- Comentário sobre a coluna
COMMENT ON COLUMN public.profiles.phone IS 'Número de telefone/celular do usuário';
