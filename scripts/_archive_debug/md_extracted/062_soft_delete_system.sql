-- =====================================================
-- Extraído de: SOFT_DELETE_SYSTEM.md
-- =====================================================
-- Execute este script no Supabase SQL Editor

UPDATE public.jobs
SET deleted_at = NULL
WHERE id = 'job-id-aqui';