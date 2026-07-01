-- Script para desativar automaticamente vagas expiradas
-- Este script cria uma função e um trigger que desativa vagas quando a data de expiração é atingida

-- Função para desativar vagas expiradas
CREATE OR REPLACE FUNCTION deactivate_expired_jobs()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Atualizar vagas que expiraram (is_active = true e expires_at <= now)
  UPDATE public.jobs
  SET is_active = false,
      updated_at = timezone('utc'::text, now())
  WHERE is_active = true
    AND expires_at IS NOT NULL
    AND expires_at <= timezone('utc'::text, now());
  
  -- Log de quantas vagas foram desativadas
  RAISE NOTICE 'Vagas expiradas desativadas: %', (SELECT count(*) FROM public.jobs WHERE is_active = false AND expires_at IS NOT NULL AND expires_at <= timezone('utc'::text, now()));
END;
$$;

-- Criar extensão pg_cron se não existir (necessário para agendamento)
-- NOTA: pg_cron precisa ser habilitado no Supabase Dashboard em Database > Extensions
-- CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Agendar execução diária da função (meia-noite UTC)
-- NOTA: Descomente as linhas abaixo após habilitar pg_cron
-- SELECT cron.schedule(
--   'deactivate-expired-jobs',
--   '0 0 * * *', -- Executa todo dia à meia-noite UTC
--   $$SELECT deactivate_expired_jobs()$$
-- );

-- Alternativa: Trigger que verifica na consulta (mais eficiente para poucos registros)
-- Atualizar a política de SELECT para considerar expires_at
DROP POLICY IF EXISTS "jobs_select_active" ON public.jobs;
CREATE POLICY "jobs_select_active"
  ON public.jobs FOR SELECT
  USING (
    is_active = true 
    AND (expires_at IS NULL OR expires_at > timezone('utc'::text, now()))
  );

-- Função para executar manualmente a desativação de vagas expiradas
-- Pode ser chamada via API ou manualmente
COMMENT ON FUNCTION deactivate_expired_jobs() IS 'Desativa automaticamente vagas que atingiram a data de expiração';

-- Executar uma vez para desativar vagas já expiradas
SELECT deactivate_expired_jobs();

-- Verificar vagas expiradas
SELECT 
  id,
  title,
  company_name,
  expires_at,
  is_active,
  CASE 
    WHEN expires_at IS NULL THEN 'Sem expiração'
    WHEN expires_at > timezone('utc'::text, now()) THEN 'Ativa'
    ELSE 'Expirada'
  END as status
FROM public.jobs
WHERE expires_at IS NOT NULL
ORDER BY expires_at DESC;

-- Instruções para configurar pg_cron no Supabase:
-- 1. Vá para Database > Extensions no Supabase Dashboard
-- 2. Procure por "pg_cron" e habilite
-- 3. Descomente as linhas de agendamento acima
-- 4. Execute novamente este script
