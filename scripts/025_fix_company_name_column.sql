-- =====================================================
-- SCRIPT PARA CORRIGIR A COLUNA company_name AUSENTE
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

-- Verificar se a coluna company_name existe
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'company_name' 
        AND table_schema = 'public'
    ) THEN
        RAISE NOTICE 'Coluna company_name não existe. Adicionando...';
        
        -- Adicionar a coluna company_name
        ALTER TABLE public.profiles ADD COLUMN company_name text;
        
        RAISE NOTICE 'Coluna company_name adicionada com sucesso.';
    ELSE
        RAISE NOTICE 'Coluna company_name já existe.';
    END IF;
END $$;

-- Verificar se outras colunas necessárias existem e adicionar se necessário
DO $$
BEGIN
    -- Verificar e adicionar full_name se não existir
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'full_name' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN full_name text;
        RAISE NOTICE 'Coluna full_name adicionada.';
    END IF;
    
    -- Verificar e adicionar account_type se não existir
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'account_type' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN account_type text;
        RAISE NOTICE 'Coluna account_type adicionada.';
    END IF;
    
    -- Verificar e adicionar avatar_url se não existir
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'avatar_url' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN avatar_url text;
        RAISE NOTICE 'Coluna avatar_url adicionada.';
    END IF;
    
    -- Verificar e adicionar bio se não existir
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'bio' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN bio text;
        RAISE NOTICE 'Coluna bio adicionada.';
    END IF;
    
    -- Verificar e adicionar location se não existir
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'location' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN location text;
        RAISE NOTICE 'Coluna location adicionada.';
    END IF;
    
    -- Verificar e adicionar website_url se não existir
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'website_url' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN website_url text;
        RAISE NOTICE 'Coluna website_url adicionada.';
    END IF;
    
    -- Verificar e adicionar linkedin_url se não existir
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'linkedin_url' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN linkedin_url text;
        RAISE NOTICE 'Coluna linkedin_url adicionada.';
    END IF;
    
    -- Verificar e adicionar github_url se não existir
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'github_url' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN github_url text;
        RAISE NOTICE 'Coluna github_url adicionada.';
    END IF;
    
    -- Verificar e adicionar cnpj se não existir
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'cnpj' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN cnpj text;
        RAISE NOTICE 'Coluna cnpj adicionada.';
    END IF;
    
    -- Verificar e adicionar business_area se não existir
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'business_area' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN business_area text;
        RAISE NOTICE 'Coluna business_area adicionada.';
    END IF;
    
    -- Verificar e adicionar company_description se não existir
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'company_description' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN company_description text;
        RAISE NOTICE 'Coluna company_description adicionada.';
    END IF;
    
    -- Verificar e adicionar interests se não existir
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'interests' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN interests text[];
        RAISE NOTICE 'Coluna interests adicionada.';
    END IF;
    
    -- Verificar e adicionar banner_url se não existir
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'banner_url' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN banner_url text;
        RAISE NOTICE 'Coluna banner_url adicionada.';
    END IF;
    
    -- Verificar e adicionar created_at se não existir
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'created_at' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN created_at timestamp with time zone default timezone('utc'::text, now());
        RAISE NOTICE 'Coluna created_at adicionada.';
    END IF;
    
    -- Verificar e adicionar updated_at se não existir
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

-- Adicionar constraints se não existirem
DO $$
BEGIN
    -- Adicionar constraint para account_type se não existir
    IF NOT EXISTS (
        SELECT FROM information_schema.check_constraints 
        WHERE constraint_name = 'profiles_account_type_check'
    ) THEN
        ALTER TABLE public.profiles ADD CONSTRAINT profiles_account_type_check 
        CHECK (account_type IN ('personal', 'company'));
        RAISE NOTICE 'Constraint account_type adicionada.';
    END IF;
END $$;

-- Criar índices se não existirem
CREATE INDEX IF NOT EXISTS profiles_account_type_idx ON public.profiles(account_type);
CREATE INDEX IF NOT EXISTS profiles_created_at_idx ON public.profiles(created_at DESC);

-- Criar índices para busca se não existirem
CREATE INDEX IF NOT EXISTS idx_profiles_full_name_ilike ON profiles (lower(full_name));
CREATE INDEX IF NOT EXISTS idx_profiles_company_name_ilike ON profiles (lower(company_name));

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

-- Verificar se RLS está habilitado
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM pg_class 
        WHERE relname = 'profiles' 
        AND relrowsecurity = true
    ) THEN
        ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
        RAISE NOTICE 'RLS habilitado na tabela profiles.';
    ELSE
        RAISE NOTICE 'RLS já está habilitado na tabela profiles.';
    END IF;
END $$;

-- Criar políticas RLS se não existirem
DO $$
BEGIN
    -- Política de seleção
    IF NOT EXISTS (
        SELECT FROM pg_policies 
        WHERE tablename = 'profiles' 
        AND policyname = 'profiles_select_all'
    ) THEN
        CREATE POLICY "profiles_select_all"
        ON public.profiles FOR SELECT
        USING (true);
        RAISE NOTICE 'Política profiles_select_all criada.';
    END IF;
    
    -- Política de inserção
    IF NOT EXISTS (
        SELECT FROM pg_policies 
        WHERE tablename = 'profiles' 
        AND policyname = 'profiles_insert_own'
    ) THEN
        CREATE POLICY "profiles_insert_own"
        ON public.profiles FOR INSERT
        WITH CHECK (auth.uid() = id);
        RAISE NOTICE 'Política profiles_insert_own criada.';
    END IF;
    
    -- Política de atualização
    IF NOT EXISTS (
        SELECT FROM pg_policies 
        WHERE tablename = 'profiles' 
        AND policyname = 'profiles_update_own'
    ) THEN
        CREATE POLICY "profiles_update_own"
        ON public.profiles FOR UPDATE
        USING (auth.uid() = id);
        RAISE NOTICE 'Política profiles_update_own criada.';
    END IF;
    
    -- Política de exclusão
    IF NOT EXISTS (
        SELECT FROM pg_policies 
        WHERE tablename = 'profiles' 
        AND policyname = 'profiles_delete_own'
    ) THEN
        CREATE POLICY "profiles_delete_own"
        ON public.profiles FOR DELETE
        USING (auth.uid() = id);
        RAISE NOTICE 'Política profiles_delete_own criada.';
    END IF;
END $$;

-- Verificação final
SELECT 
    'Tabela profiles verificada com sucesso!' as status,
    count(*) as total_columns
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND table_schema = 'public';
