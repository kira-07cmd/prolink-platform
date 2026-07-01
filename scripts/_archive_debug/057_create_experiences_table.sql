-- =====================================================
-- CRIAR TABELA EXPERIENCES PARA EXPERIÊNCIAS DE TRABALHO
-- =====================================================
-- Execute este script no Supabase SQL Editor

-- Criar tabela experiences
CREATE TABLE IF NOT EXISTS public.experiences (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  company_name text NOT NULL,
  position text NOT NULL,
  industry text NOT NULL,
  location text,
  start_date date NOT NULL,
  end_date date,
  is_current boolean DEFAULT false,
  summary text NOT NULL,
  skills text[] DEFAULT '{}',
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Habilitar RLS
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "experiences_select_all"
  ON public.experiences FOR SELECT
  USING (true);

CREATE POLICY "experiences_insert_own"
  ON public.experiences FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "experiences_update_own"
  ON public.experiences FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "experiences_delete_own"
  ON public.experiences FOR DELETE
  USING (auth.uid() = user_id);

-- Criar índices para otimizar consultas
CREATE INDEX IF NOT EXISTS experiences_user_id_idx ON public.experiences(user_id);
CREATE INDEX IF NOT EXISTS experiences_start_date_idx ON public.experiences(start_date DESC);
CREATE INDEX IF NOT EXISTS experiences_company_name_idx ON public.experiences(company_name);
CREATE INDEX IF NOT EXISTS experiences_skills_idx ON public.experiences USING gin(skills) WHERE skills IS NOT NULL;

-- Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION update_experiences_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_experiences_updated_at
  BEFORE UPDATE ON public.experiences
  FOR EACH ROW
  EXECUTE FUNCTION update_experiences_updated_at();

-- Comentários sobre a tabela e colunas
COMMENT ON TABLE public.experiences IS 'Tabela para armazenar experiências profissionais dos usuários';
COMMENT ON COLUMN public.experiences.user_id IS 'ID do usuário proprietário da experiência';
COMMENT ON COLUMN public.experiences.company_name IS 'Nome da empresa';
COMMENT ON COLUMN public.experiences.position IS 'Cargo ocupado na empresa';
COMMENT ON COLUMN public.experiences.industry IS 'Ramo de atuação da empresa';
COMMENT ON COLUMN public.experiences.location IS 'Localização da empresa (opcional)';
COMMENT ON COLUMN public.experiences.start_date IS 'Data de início do trabalho';
COMMENT ON COLUMN public.experiences.end_date IS 'Data de fim do trabalho (null se is_current = true)';
COMMENT ON COLUMN public.experiences.is_current IS 'Indica se é o trabalho atual';
COMMENT ON COLUMN public.experiences.summary IS 'Resumo das responsabilidades e conquistas';
COMMENT ON COLUMN public.experiences.skills IS 'Array de habilidades utilizadas no trabalho';
