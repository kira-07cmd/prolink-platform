-- TESTE DIRETO: Verificar se consegue atualizar deleted_at manualmente

-- 1. Ver tipo da coluna
SELECT 
  column_name, 
  data_type, 
  udt_name,
  is_nullable
FROM information_schema.columns 
WHERE table_name = 'jobs' 
AND column_name IN ('deleted_at', 'created_at', 'updated_at');

-- 2. Pegar ID de uma vaga ativa
SELECT id, title, company_id, deleted_at, is_active
FROM public.jobs
WHERE deleted_at IS NULL
LIMIT 1;

-- 3. TESTE: Tentar atualizar deleted_at diretamente (SEM RLS)
-- SUBSTITUA 'SEU-COMPANY-ID' pelo company_id da vaga acima
-- SUBSTITUA 'SEU-JOB-ID' pelo id da vaga acima

-- Desabilitar RLS para teste
ALTER TABLE public.jobs DISABLE ROW LEVEL SECURITY;

-- Tentar UPDATE
UPDATE public.jobs
SET deleted_at = now()
WHERE id = 'SEU-JOB-ID'
RETURNING id, title, deleted_at, is_active;

-- Se funcionou, reverter
UPDATE public.jobs
SET deleted_at = NULL
WHERE id = 'SEU-JOB-ID';

-- Reabilitar RLS
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

-- 4. TESTE 2: Tentar COM RLS habilitado
-- Isso vai simular o que a aplicação faz

-- Primeiro, verificar sua sessão
SELECT 
  auth.uid() as meu_user_id,
  auth.role() as minha_role;

-- Se auth.uid() retornar NULL, você precisa estar logado via aplicação
-- Execute este teste NA APLICAÇÃO, não direto no SQL Editor

-- Mensagem
SELECT 'Teste concluído! Veja os resultados acima.' as status;
