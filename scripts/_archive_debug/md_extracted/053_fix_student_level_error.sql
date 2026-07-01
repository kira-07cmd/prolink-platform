-- =====================================================
-- Extraído de: FIX_STUDENT_LEVEL_ERROR.md
-- =====================================================
-- Execute este script no Supabase SQL Editor

-- Copie e cole este comando:

-- Remover constraint antiga
ALTER TABLE public.jobs DROP CONSTRAINT IF EXISTS jobs_experience_level_check;

-- Adicionar nova constraint com 'Estudante'
ALTER TABLE public.jobs ADD CONSTRAINT jobs_experience_level_check 
CHECK (experience_level IN (
  'Estudante', 'Júnior', 'Pleno', 'Sênior', 'Pleno/Sênior',
  'student', 'entry', 'mid', 'senior', 'lead'
));