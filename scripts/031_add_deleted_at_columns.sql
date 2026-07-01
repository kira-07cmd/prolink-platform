-- Adicionar coluna deleted_at para soft delete nas tabelas principais
-- Isso separa o conceito de "desativar" (is_active) do conceito de "deletar" (deleted_at)

-- =====================================================
-- 1. TABELA JOBS
-- =====================================================

-- Adicionar coluna deleted_at se não existir
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'jobs' 
    AND column_name = 'deleted_at' 
    AND table_schema = 'public'
  ) THEN
    ALTER TABLE public.jobs ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;
    RAISE NOTICE 'Coluna deleted_at adicionada à tabela jobs';
  ELSE
    RAISE NOTICE 'Coluna deleted_at já existe na tabela jobs';
  END IF;
END $$;

-- Criar índice para deleted_at
CREATE INDEX IF NOT EXISTS jobs_deleted_at_idx ON public.jobs(deleted_at);

-- Atualizar política de SELECT para excluir registros deletados
DROP POLICY IF EXISTS "jobs_select_active" ON public.jobs;
CREATE POLICY "jobs_select_active"
  ON public.jobs FOR SELECT
  USING (
    deleted_at IS NULL 
    AND is_active = true 
    AND (expires_at IS NULL OR expires_at > timezone('utc'::text, now()))
  );

-- Atualizar política para empresa visualizar suas vagas (exceto deletadas)
DROP POLICY IF EXISTS "jobs_select_own_company" ON public.jobs;
CREATE POLICY "jobs_select_own_company"
  ON public.jobs FOR SELECT
  USING (auth.uid() = company_id AND deleted_at IS NULL);

-- Política de UPDATE (permite marcar como deletada, mas não atualizar vagas já deletadas)
DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;
CREATE POLICY "jobs_update_company"
  ON public.jobs FOR UPDATE
  USING (auth.uid() = company_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = company_id);

-- =====================================================
-- 2. TABELA POSTS
-- =====================================================

-- Adicionar coluna deleted_at se não existir
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'posts' 
    AND column_name = 'deleted_at' 
    AND table_schema = 'public'
  ) THEN
    ALTER TABLE public.posts ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;
    RAISE NOTICE 'Coluna deleted_at adicionada à tabela posts';
  ELSE
    RAISE NOTICE 'Coluna deleted_at já existe na tabela posts';
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS posts_deleted_at_idx ON public.posts(deleted_at);

-- Atualizar política de SELECT para posts
DROP POLICY IF EXISTS "posts_select_all" ON public.posts;
CREATE POLICY "posts_select_all"
  ON public.posts FOR SELECT
  USING (deleted_at IS NULL);

-- =====================================================
-- 3. TABELA PROFILES
-- =====================================================

-- Adicionar coluna deleted_at se não existir
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profiles' 
    AND column_name = 'deleted_at' 
    AND table_schema = 'public'
  ) THEN
    ALTER TABLE public.profiles ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;
    RAISE NOTICE 'Coluna deleted_at adicionada à tabela profiles';
  ELSE
    RAISE NOTICE 'Coluna deleted_at já existe na tabela profiles';
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS profiles_deleted_at_idx ON public.profiles(deleted_at);

-- Atualizar política de SELECT para profiles
DROP POLICY IF EXISTS "profiles_select_all" ON public.profiles;
CREATE POLICY "profiles_select_all"
  ON public.profiles FOR SELECT
  USING (deleted_at IS NULL);

-- =====================================================
-- 4. TABELA CONNECTIONS
-- =====================================================

-- Adicionar coluna deleted_at se não existir
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'connections' 
    AND column_name = 'deleted_at' 
    AND table_schema = 'public'
  ) THEN
    ALTER TABLE public.connections ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;
    RAISE NOTICE 'Coluna deleted_at adicionada à tabela connections';
  ELSE
    RAISE NOTICE 'Coluna deleted_at já existe na tabela connections';
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS connections_deleted_at_idx ON public.connections(deleted_at);

-- =====================================================
-- 5. TABELA APPLICATIONS
-- =====================================================

-- Adicionar coluna deleted_at se não existir
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'applications' 
    AND column_name = 'deleted_at' 
    AND table_schema = 'public'
  ) THEN
    ALTER TABLE public.applications ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;
    RAISE NOTICE 'Coluna deleted_at adicionada à tabela applications';
  ELSE
    RAISE NOTICE 'Coluna deleted_at já existe na tabela applications';
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS applications_deleted_at_idx ON public.applications(deleted_at);

-- =====================================================
-- 6. TABELA COMMENTS
-- =====================================================

-- Adicionar coluna deleted_at se não existir
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'comments' 
    AND column_name = 'deleted_at' 
    AND table_schema = 'public'
  ) THEN
    ALTER TABLE public.comments ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;
    RAISE NOTICE 'Coluna deleted_at adicionada à tabela comments';
  ELSE
    RAISE NOTICE 'Coluna deleted_at já existe na tabela comments';
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS comments_deleted_at_idx ON public.comments(deleted_at);

-- =====================================================
-- VERIFICAÇÃO FINAL
-- =====================================================

-- Verificar colunas created_at em todas as tabelas
SELECT 
  table_name,
  column_name,
  data_type,
  is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
  AND column_name = 'deleted_at'
  AND table_name IN ('jobs', 'posts', 'profiles', 'connections', 'applications', 'comments')
ORDER BY table_name;

-- Mensagem de sucesso
SELECT 'Colunas deleted_at adicionadas com sucesso em todas as tabelas!' as status;
