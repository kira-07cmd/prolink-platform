-- =====================================================
-- CRIAR TABELA EDUCATION PARA FORMAÇÕES ACADÊMICAS
-- =====================================================
-- Execute este script no Supabase SQL Editor

-- Criar tabela education
CREATE TABLE IF NOT EXISTS public.education (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  institution text NOT NULL,
  course_name text NOT NULL,
  course_level text NOT NULL,
  is_completed boolean DEFAULT false,
  completion_date date,
  modality text NOT NULL,
  description text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Habilitar RLS
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "education_select_all"
  ON public.education FOR SELECT
  USING (true);

CREATE POLICY "education_insert_own"
  ON public.education FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "education_update_own"
  ON public.education FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "education_delete_own"
  ON public.education FOR DELETE
  USING (auth.uid() = user_id);

-- Criar índices para otimizar consultas
CREATE INDEX IF NOT EXISTS education_user_id_idx ON public.education(user_id);
CREATE INDEX IF NOT EXISTS education_institution_idx ON public.education(institution);
CREATE INDEX IF NOT EXISTS education_course_level_idx ON public.education(course_level);
CREATE INDEX IF NOT EXISTS education_is_completed_idx ON public.education(is_completed);

-- Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION update_education_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_education_updated_at
  BEFORE UPDATE ON public.education
  FOR EACH ROW
  EXECUTE FUNCTION update_education_updated_at();

-- Comentários sobre a tabela e colunas
COMMENT ON TABLE public.education IS 'Tabela para armazenar formações acadêmicas dos usuários';
COMMENT ON COLUMN public.education.user_id IS 'ID do usuário proprietário da formação';
COMMENT ON COLUMN public.education.institution IS 'Nome da instituição de ensino';
COMMENT ON COLUMN public.education.course_name IS 'Nome do curso';
COMMENT ON COLUMN public.education.course_level IS 'Nível do curso (Ensino Médio, Graduação, etc.)';
COMMENT ON COLUMN public.education.is_completed IS 'Indica se o curso foi concluído';
COMMENT ON COLUMN public.education.completion_date IS 'Data de conclusão ou previsão de conclusão';
COMMENT ON COLUMN public.education.modality IS 'Modalidade do curso (Presencial, EAD, etc.)';
COMMENT ON COLUMN public.education.description IS 'Descrição adicional sobre a formação';
