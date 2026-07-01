-- =====================================================
-- SCRIPT PARA CORRIGIR A TABELA JOBS
-- =====================================================
-- Execute este script no Supabase SQL Editor

-- Verificar se a tabela jobs existe
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'jobs' AND table_schema = 'public') THEN
        RAISE EXCEPTION 'Tabela jobs não existe. Execute primeiro os scripts de criação das tabelas.';
    END IF;
    
    RAISE NOTICE 'Tabela jobs encontrada.';
END $$;

-- Adicionar coluna company_name se não existir
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'jobs' 
        AND column_name = 'company_name' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.jobs ADD COLUMN company_name text;
        RAISE NOTICE 'Coluna company_name adicionada à tabela jobs.';
    ELSE
        RAISE NOTICE 'Coluna company_name já existe na tabela jobs.';
    END IF;
END $$;

-- Adicionar outras colunas essenciais se não existirem
DO $$
BEGIN
    -- company_id
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'jobs' 
        AND column_name = 'company_id' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.jobs ADD COLUMN company_id uuid;
        RAISE NOTICE 'Coluna company_id adicionada.';
    END IF;
    
    -- title
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'jobs' 
        AND column_name = 'title' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.jobs ADD COLUMN title text;
        RAISE NOTICE 'Coluna title adicionada.';
    END IF;
    
    -- description
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'jobs' 
        AND column_name = 'description' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.jobs ADD COLUMN description text;
        RAISE NOTICE 'Coluna description adicionada.';
    END IF;
    
    -- location
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'jobs' 
        AND column_name = 'location' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.jobs ADD COLUMN location text;
        RAISE NOTICE 'Coluna location adicionada.';
    END IF;
    
    -- contract_type
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'jobs' 
        AND column_name = 'contract_type' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.jobs ADD COLUMN contract_type text;
        RAISE NOTICE 'Coluna contract_type adicionada.';
    END IF;
    
    -- experience_level
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'jobs' 
        AND column_name = 'experience_level' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.jobs ADD COLUMN experience_level text;
        RAISE NOTICE 'Coluna experience_level adicionada.';
    END IF;
    
    -- modality
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'jobs' 
        AND column_name = 'modality' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.jobs ADD COLUMN modality text;
        RAISE NOTICE 'Coluna modality adicionada.';
    END IF;
    
    -- salary_min
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'jobs' 
        AND column_name = 'salary_min' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.jobs ADD COLUMN salary_min integer;
        RAISE NOTICE 'Coluna salary_min adicionada.';
    END IF;
    
    -- salary_max
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'jobs' 
        AND column_name = 'salary_max' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.jobs ADD COLUMN salary_max integer;
        RAISE NOTICE 'Coluna salary_max adicionada.';
    END IF;
    
    -- currency
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'jobs' 
        AND column_name = 'currency' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.jobs ADD COLUMN currency text DEFAULT 'BRL';
        RAISE NOTICE 'Coluna currency adicionada.';
    END IF;
    
    -- skills
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'jobs' 
        AND column_name = 'skills' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.jobs ADD COLUMN skills text[];
        RAISE NOTICE 'Coluna skills adicionada.';
    END IF;
    
    -- requirements
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'jobs' 
        AND column_name = 'requirements' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.jobs ADD COLUMN requirements text;
        RAISE NOTICE 'Coluna requirements adicionada.';
    END IF;
    
    -- benefits
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'jobs' 
        AND column_name = 'benefits' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.jobs ADD COLUMN benefits text;
        RAISE NOTICE 'Coluna benefits adicionada.';
    END IF;
    
    -- is_active
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'jobs' 
        AND column_name = 'is_active' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.jobs ADD COLUMN is_active boolean DEFAULT true;
        RAISE NOTICE 'Coluna is_active adicionada.';
    END IF;
    
    -- applications_count
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'jobs' 
        AND column_name = 'applications_count' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.jobs ADD COLUMN applications_count integer DEFAULT 0;
        RAISE NOTICE 'Coluna applications_count adicionada.';
    END IF;
    
    -- created_at
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'jobs' 
        AND column_name = 'created_at' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.jobs ADD COLUMN created_at timestamp with time zone DEFAULT timezone('utc'::text, now());
        RAISE NOTICE 'Coluna created_at adicionada.';
    END IF;
    
    -- updated_at
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'jobs' 
        AND column_name = 'updated_at' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.jobs ADD COLUMN updated_at timestamp with time zone DEFAULT timezone('utc'::text, now());
        RAISE NOTICE 'Coluna updated_at adicionada.';
    END IF;
    
    -- expires_at
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'jobs' 
        AND column_name = 'expires_at' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.jobs ADD COLUMN expires_at timestamp with time zone;
        RAISE NOTICE 'Coluna expires_at adicionada.';
    END IF;
END $$;

-- Adicionar constraints se não existirem
DO $$
BEGIN
    -- Constraint para contract_type
    BEGIN
        ALTER TABLE public.jobs ADD CONSTRAINT jobs_contract_type_check 
        CHECK (contract_type IN ('CLT', 'PJ', 'Estágio', 'Freelance'));
        RAISE NOTICE 'Constraint contract_type adicionada.';
    EXCEPTION 
        WHEN duplicate_object THEN
            RAISE NOTICE 'Constraint contract_type já existe.';
    END;
    
    -- Constraint para experience_level
    BEGIN
        ALTER TABLE public.jobs ADD CONSTRAINT jobs_experience_level_check 
        CHECK (experience_level IN ('Júnior', 'Pleno', 'Sênior', 'Pleno/Sênior'));
        RAISE NOTICE 'Constraint experience_level adicionada.';
    EXCEPTION 
        WHEN duplicate_object THEN
            RAISE NOTICE 'Constraint experience_level já existe.';
    END;
    
    -- Constraint para modality
    BEGIN
        ALTER TABLE public.jobs ADD CONSTRAINT jobs_modality_check 
        CHECK (modality IN ('Presencial', 'Remoto', 'Híbrido'));
        RAISE NOTICE 'Constraint modality adicionada.';
    EXCEPTION 
        WHEN duplicate_object THEN
            RAISE NOTICE 'Constraint modality já existe.';
    END;
END $$;

-- Adicionar foreign key constraint se não existir
DO $$
BEGIN
    BEGIN
        ALTER TABLE public.jobs ADD CONSTRAINT jobs_company_id_fkey 
        FOREIGN KEY (company_id) REFERENCES public.profiles(id) ON DELETE CASCADE;
        RAISE NOTICE 'Foreign key constraint adicionada.';
    EXCEPTION 
        WHEN duplicate_object THEN
            RAISE NOTICE 'Foreign key constraint já existe.';
    END;
END $$;

-- Criar índices se não existirem
CREATE INDEX IF NOT EXISTS jobs_company_id_idx ON public.jobs(company_id);
CREATE INDEX IF NOT EXISTS jobs_is_active_idx ON public.jobs(is_active);
CREATE INDEX IF NOT EXISTS jobs_contract_type_idx ON public.jobs(contract_type);
CREATE INDEX IF NOT EXISTS jobs_experience_level_idx ON public.jobs(experience_level);
CREATE INDEX IF NOT EXISTS jobs_created_at_idx ON public.jobs(created_at DESC);
CREATE INDEX IF NOT EXISTS jobs_skills_idx ON public.jobs USING gin(skills);

-- Habilitar RLS se não estiver habilitado
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

-- Criar políticas RLS se não existirem
DO $$
BEGIN
    -- Política de seleção
    BEGIN
        CREATE POLICY "jobs_select_active"
        ON public.jobs FOR SELECT
        USING (is_active = true AND (expires_at IS NULL OR expires_at > timezone('utc'::text, now())));
        RAISE NOTICE 'Política jobs_select_active criada.';
    EXCEPTION 
        WHEN duplicate_object THEN
            RAISE NOTICE 'Política jobs_select_active já existe.';
    END;
    
    -- Política de inserção
    BEGIN
        CREATE POLICY "jobs_insert_company"
        ON public.jobs FOR INSERT
        WITH CHECK (
            auth.uid() = company_id AND
            EXISTS (
                SELECT 1 FROM public.profiles 
                WHERE id = auth.uid() AND account_type = 'company'
            )
        );
        RAISE NOTICE 'Política jobs_insert_company criada.';
    EXCEPTION 
        WHEN duplicate_object THEN
            RAISE NOTICE 'Política jobs_insert_company já existe.';
    END;
    
    -- Política de atualização
    BEGIN
        CREATE POLICY "jobs_update_company"
        ON public.jobs FOR UPDATE
        USING (auth.uid() = company_id);
        RAISE NOTICE 'Política jobs_update_company criada.';
    EXCEPTION 
        WHEN duplicate_object THEN
            RAISE NOTICE 'Política jobs_update_company já existe.';
    END;
    
    -- Política de exclusão
    BEGIN
        CREATE POLICY "jobs_delete_company"
        ON public.jobs FOR DELETE
        USING (auth.uid() = company_id);
        RAISE NOTICE 'Política jobs_delete_company criada.';
    EXCEPTION 
        WHEN duplicate_object THEN
            RAISE NOTICE 'Política jobs_delete_company já existe.';
    END;
END $$;

-- Verificar estrutura final da tabela
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'jobs' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- Verificação final
SELECT 
    'Tabela jobs verificada com sucesso!' as status,
    count(*) as total_columns
FROM information_schema.columns 
WHERE table_name = 'jobs' 
AND table_schema = 'public';
