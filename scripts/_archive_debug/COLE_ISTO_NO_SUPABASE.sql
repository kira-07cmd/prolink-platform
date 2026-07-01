-- COLE ESTE CÓDIGO NO SUPABASE SQL EDITOR E CLIQUE EM RUN

-- Adicionar coluna
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

-- Remover política antiga
DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;

-- Criar política nova (PERMITE deleted_at)
CREATE POLICY "jobs_update_company" ON public.jobs FOR UPDATE USING (auth.uid() = company_id) WITH CHECK (auth.uid() = company_id);
