-- =====================================================
-- ADICIONAR CAMPOS ABOUT, SKILLS E LANGUAGES À TABELA PROFILES
-- =====================================================
-- Execute este script no Supabase SQL Editor

-- Adicionar coluna about se não existir
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'about' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN about text;
        RAISE NOTICE 'Coluna about adicionada à tabela profiles.';
    ELSE
        RAISE NOTICE 'Coluna about já existe na tabela profiles.';
    END IF;
END $$;

-- Adicionar coluna skills se não existir
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'skills' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN skills text[];
        RAISE NOTICE 'Coluna skills adicionada à tabela profiles.';
    ELSE
        RAISE NOTICE 'Coluna skills já existe na tabela profiles.';
    END IF;
END $$;

-- Adicionar coluna languages se não existir
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'languages' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN languages text[];
        RAISE NOTICE 'Coluna languages adicionada à tabela profiles.';
    ELSE
        RAISE NOTICE 'Coluna languages já existe na tabela profiles.';
    END IF;
END $$;

-- Criar índices para otimizar buscas
CREATE INDEX IF NOT EXISTS profiles_skills_idx ON public.profiles USING gin(skills) WHERE skills IS NOT NULL;
CREATE INDEX IF NOT EXISTS profiles_languages_idx ON public.profiles USING gin(languages) WHERE languages IS NOT NULL;

-- Comentários sobre as colunas
COMMENT ON COLUMN public.profiles.about IS 'Descrição pessoal do usuário';
COMMENT ON COLUMN public.profiles.skills IS 'Array de habilidades do usuário';
COMMENT ON COLUMN public.profiles.languages IS 'Array de idiomas do usuário';
