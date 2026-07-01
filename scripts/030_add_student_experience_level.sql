-- Adicionar 'Estudante' como opção de nível de experiência

-- Primeiro, verificar a constraint atual
SELECT conname, pg_get_constraintdef(oid) 
FROM pg_constraint 
WHERE conrelid = 'public.jobs'::regclass 
AND contype = 'c'
AND conname LIKE '%experience%';

-- Remover a constraint antiga
ALTER TABLE public.jobs DROP CONSTRAINT IF EXISTS jobs_experience_level_check;

-- Adicionar nova constraint com 'Estudante' e 'student'
ALTER TABLE public.jobs ADD CONSTRAINT jobs_experience_level_check 
CHECK (experience_level IN ('Estudante', 'Júnior', 'Pleno', 'Sênior', 'Pleno/Sênior', 'student', 'entry', 'mid', 'senior', 'lead'));

-- Verificar a constraint após atualização
SELECT conname, pg_get_constraintdef(oid) 
FROM pg_constraint 
WHERE conrelid = 'public.jobs'::regclass 
AND conname = 'jobs_experience_level_check';

-- Teste: Inserir e remover uma vaga de teste com nível 'Estudante'
DO $$
DECLARE
  test_job_id uuid;
  test_company_id uuid;
BEGIN
  -- Pegar um company_id válido
  SELECT id INTO test_company_id FROM public.profiles WHERE account_type = 'company' LIMIT 1;
  
  IF test_company_id IS NOT NULL THEN
    -- Tentar inserir vaga de teste com 'Estudante'
    INSERT INTO public.jobs (
      company_id,
      company_name,
      title,
      description,
      contract_type,
      experience_level,
      modality,
      location,
      job_type
    ) VALUES (
      test_company_id,
      'Teste',
      'Vaga Teste Estudante',
      'Teste de constraint',
      'Estágio',
      'Estudante',
      'Remoto',
      'São Paulo',
      'internship'
    ) RETURNING id INTO test_job_id;
    
    -- Remover vaga de teste
    DELETE FROM public.jobs WHERE id = test_job_id;
    
    RAISE NOTICE 'Teste com "Estudante" passou! Constraint atualizada com sucesso.';
  ELSE
    RAISE NOTICE 'Nenhuma empresa encontrada para teste. Mas a constraint foi atualizada.';
  END IF;
END $$;
