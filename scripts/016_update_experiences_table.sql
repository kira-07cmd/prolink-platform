-- =====================================================
-- ATUALIZAR TABELA EXPERIENCES EXISTENTE
-- =====================================================
-- Execute este script no Supabase SQL Editor

-- Adicionar coluna industry se não existir
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'experiences' 
        AND column_name = 'industry' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.experiences ADD COLUMN industry text;
        RAISE NOTICE 'Coluna industry adicionada à tabela experiences.';
    ELSE
        RAISE NOTICE 'Coluna industry já existe na tabela experiences.';
    END IF;
END $$;

-- Adicionar coluna summary se não existir (renomear description para summary se necessário)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'experiences' 
        AND column_name = 'summary' 
        AND table_schema = 'public'
    ) THEN
        -- Se existe description, renomear para summary
        IF EXISTS (
            SELECT FROM information_schema.columns 
            WHERE table_name = 'experiences' 
            AND column_name = 'description' 
            AND table_schema = 'public'
        ) THEN
            ALTER TABLE public.experiences RENAME COLUMN description TO summary;
            RAISE NOTICE 'Coluna description renomeada para summary.';
        ELSE
            ALTER TABLE public.experiences ADD COLUMN summary text;
            RAISE NOTICE 'Coluna summary adicionada à tabela experiences.';
        END IF;
    ELSE
        RAISE NOTICE 'Coluna summary já existe na tabela experiences.';
    END IF;
END $$;

-- Adicionar coluna skills se não existir
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'experiences' 
        AND column_name = 'skills' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.experiences ADD COLUMN skills text[] DEFAULT '{}';
        RAISE NOTICE 'Coluna skills adicionada à tabela experiences.';
    ELSE
        RAISE NOTICE 'Coluna skills já existe na tabela experiences.';
    END IF;
END $$;

-- Criar índices se não existirem
CREATE INDEX IF NOT EXISTS experiences_user_id_idx ON public.experiences(user_id);
CREATE INDEX IF NOT EXISTS experiences_start_date_idx ON public.experiences(start_date DESC);
CREATE INDEX IF NOT EXISTS experiences_company_name_idx ON public.experiences(company_name);
CREATE INDEX IF NOT EXISTS experiences_skills_idx ON public.experiences USING gin(skills) WHERE skills IS NOT NULL;

-- Criar trigger para updated_at se não existir
CREATE OR REPLACE FUNCTION update_experiences_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Remover trigger existente se houver e criar novo
DROP TRIGGER IF EXISTS update_experiences_updated_at ON public.experiences;
CREATE TRIGGER update_experiences_updated_at
  BEFORE UPDATE ON public.experiences
  FOR EACH ROW
  EXECUTE FUNCTION update_experiences_updated_at();

-- Adicionar comentários nas colunas
COMMENT ON COLUMN public.experiences.industry IS 'Ramo de atuação da empresa';
COMMENT ON COLUMN public.experiences.summary IS 'Resumo das responsabilidades e conquistas';
COMMENT ON COLUMN public.experiences.skills IS 'Array de habilidades utilizadas no trabalho';

-- Verificar se RLS está habilitado, se não, habilitar
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_class 
        WHERE relname = 'experiences' 
        AND relrowsecurity = true
    ) THEN
        ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
        RAISE NOTICE 'RLS habilitado na tabela experiences.';
    ELSE
        RAISE NOTICE 'RLS já está habilitado na tabela experiences.';
    END IF;
END $$;

-- Criar políticas RLS apenas se não existirem
DO $$
BEGIN
    -- Política de SELECT
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'experiences' 
        AND policyname = 'experiences_select_all'
    ) THEN
        CREATE POLICY "experiences_select_all"
          ON public.experiences FOR SELECT
          USING (true);
        RAISE NOTICE 'Política experiences_select_all criada.';
    ELSE
        RAISE NOTICE 'Política experiences_select_all já existe.';
    END IF;

    -- Política de INSERT
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'experiences' 
        AND policyname = 'experiences_insert_own'
    ) THEN
        CREATE POLICY "experiences_insert_own"
          ON public.experiences FOR INSERT
          WITH CHECK (auth.uid() = user_id);
        RAISE NOTICE 'Política experiences_insert_own criada.';
    ELSE
        RAISE NOTICE 'Política experiences_insert_own já existe.';
    END IF;

    -- Política de UPDATE
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'experiences' 
        AND policyname = 'experiences_update_own'
    ) THEN
        CREATE POLICY "experiences_update_own"
          ON public.experiences FOR UPDATE
          USING (auth.uid() = user_id);
        RAISE NOTICE 'Política experiences_update_own criada.';
    ELSE
        RAISE NOTICE 'Política experiences_update_own já existe.';
    END IF;

    -- Política de DELETE
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'experiences' 
        AND policyname = 'experiences_delete_own'
    ) THEN
        CREATE POLICY "experiences_delete_own"
          ON public.experiences FOR DELETE
          USING (auth.uid() = user_id);
        RAISE NOTICE 'Política experiences_delete_own criada.';
    ELSE
        RAISE NOTICE 'Política experiences_delete_own já existe.';
    END IF;
END $$;
