-- =====================================================
-- ADICIONAR CAMPO START_DATE À TABELA EDUCATION
-- =====================================================
-- Execute este script no Supabase SQL Editor

-- Adiciona a coluna 'start_date' à tabela 'education' se ela não existir
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'education' 
        AND column_name = 'start_date' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.education ADD COLUMN start_date date;
        RAISE NOTICE 'Coluna start_date adicionada à tabela education.';
    END IF;
END $$;

-- Cria um índice na coluna 'start_date' para otimização de busca, se não existir
CREATE INDEX IF NOT EXISTS education_start_date_idx ON public.education(start_date);

-- Adiciona um comentário à coluna 'start_date' para documentação
COMMENT ON COLUMN public.education.start_date IS 'Data de início do curso.';
