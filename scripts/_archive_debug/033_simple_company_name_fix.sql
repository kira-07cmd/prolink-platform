-- =====================================================
-- SCRIPT SIMPLIFICADO PARA CORRIGIR A COLUNA company_name
-- =====================================================
-- Execute este script no Supabase SQL Editor

-- Verificar se a tabela profiles existe
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'profiles' AND table_schema = 'public') THEN
        RAISE EXCEPTION 'Tabela profiles não existe. Execute primeiro os scripts de criação das tabelas.';
    END IF;
    
    RAISE NOTICE 'Tabela profiles encontrada.';
END $$;

-- Adicionar coluna company_name se não existir
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'company_name' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN company_name text;
        RAISE NOTICE 'Coluna company_name adicionada com sucesso.';
    ELSE
        RAISE NOTICE 'Coluna company_name já existe.';
    END IF;
END $$;

-- Adicionar outras colunas essenciais se não existirem
DO $$
BEGIN
    -- full_name
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'full_name' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN full_name text;
        RAISE NOTICE 'Coluna full_name adicionada.';
    END IF;
    
    -- account_type
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'account_type' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN account_type text;
        RAISE NOTICE 'Coluna account_type adicionada.';
    END IF;
    
    -- avatar_url
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'avatar_url' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN avatar_url text;
        RAISE NOTICE 'Coluna avatar_url adicionada.';
    END IF;
    
    -- bio
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'bio' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN bio text;
        RAISE NOTICE 'Coluna bio adicionada.';
    END IF;
    
    -- location
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'location' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN location text;
        RAISE NOTICE 'Coluna location adicionada.';
    END IF;
    
    -- website_url
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'website_url' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN website_url text;
        RAISE NOTICE 'Coluna website_url adicionada.';
    END IF;
    
    -- linkedin_url
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'linkedin_url' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN linkedin_url text;
        RAISE NOTICE 'Coluna linkedin_url adicionada.';
    END IF;
    
    -- github_url
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'github_url' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN github_url text;
        RAISE NOTICE 'Coluna github_url adicionada.';
    END IF;
    
    -- cnpj
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'cnpj' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN cnpj text;
        RAISE NOTICE 'Coluna cnpj adicionada.';
    END IF;
    
    -- business_area
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'business_area' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN business_area text;
        RAISE NOTICE 'Coluna business_area adicionada.';
    END IF;
    
    -- company_description
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'company_description' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN company_description text;
        RAISE NOTICE 'Coluna company_description adicionada.';
    END IF;
    
    -- interests
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'interests' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN interests text[];
        RAISE NOTICE 'Coluna interests adicionada.';
    END IF;
    
    -- banner_url
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'banner_url' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN banner_url text;
        RAISE NOTICE 'Coluna banner_url adicionada.';
    END IF;
    
    -- created_at
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'created_at' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN created_at timestamp with time zone default timezone('utc'::text, now());
        RAISE NOTICE 'Coluna created_at adicionada.';
    END IF;
    
    -- updated_at
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'updated_at' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN updated_at timestamp with time zone default timezone('utc'::text, now());
        RAISE NOTICE 'Coluna updated_at adicionada.';
    END IF;
END $$;

-- Adicionar constraint para account_type (sem verificação de existência para evitar erro)
DO $$
BEGIN
    BEGIN
        ALTER TABLE public.profiles ADD CONSTRAINT profiles_account_type_check 
        CHECK (account_type IN ('personal', 'company'));
        RAISE NOTICE 'Constraint account_type adicionada.';
    EXCEPTION 
        WHEN duplicate_object THEN
            RAISE NOTICE 'Constraint account_type já existe.';
    END;
END $$;

-- Criar índices básicos
CREATE INDEX IF NOT EXISTS profiles_account_type_idx ON public.profiles(account_type);
CREATE INDEX IF NOT EXISTS profiles_created_at_idx ON public.profiles(created_at DESC);

-- Criar índices para busca
CREATE INDEX IF NOT EXISTS idx_profiles_full_name_ilike ON profiles (lower(full_name));
CREATE INDEX IF NOT EXISTS idx_profiles_company_name_ilike ON profiles (lower(company_name));

-- Habilitar RLS se não estiver habilitado
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Criar políticas RLS básicas (sem verificação de existência)
DO $$
BEGIN
    BEGIN
        CREATE POLICY "profiles_select_all"
        ON public.profiles FOR SELECT
        USING (true);
        RAISE NOTICE 'Política profiles_select_all criada.';
    EXCEPTION 
        WHEN duplicate_object THEN
            RAISE NOTICE 'Política profiles_select_all já existe.';
    END;
    
    BEGIN
        CREATE POLICY "profiles_insert_own"
        ON public.profiles FOR INSERT
        WITH CHECK (auth.uid() = id);
        RAISE NOTICE 'Política profiles_insert_own criada.';
    EXCEPTION 
        WHEN duplicate_object THEN
            RAISE NOTICE 'Política profiles_insert_own já existe.';
    END;
    
    BEGIN
        CREATE POLICY "profiles_update_own"
        ON public.profiles FOR UPDATE
        USING (auth.uid() = id);
        RAISE NOTICE 'Política profiles_update_own criada.';
    EXCEPTION 
        WHEN duplicate_object THEN
            RAISE NOTICE 'Política profiles_update_own já existe.';
    END;
    
    BEGIN
        CREATE POLICY "profiles_delete_own"
        ON public.profiles FOR DELETE
        USING (auth.uid() = id);
        RAISE NOTICE 'Política profiles_delete_own criada.';
    EXCEPTION 
        WHEN duplicate_object THEN
            RAISE NOTICE 'Política profiles_delete_own já existe.';
    END;
END $$;

-- Verificar estrutura final da tabela
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- Verificação final
SELECT 
    'Tabela profiles verificada com sucesso!' as status,
    count(*) as total_columns
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND table_schema = 'public';
