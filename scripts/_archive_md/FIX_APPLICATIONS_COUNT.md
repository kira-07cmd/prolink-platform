# 🔧 DIAGNÓSTICO - Contagem de Candidatos

## 🔴 PROBLEMA
O botão "Ver Candidatos (0)" sempre mostra zero, mesmo com pessoas se candidatando.

## 🔍 DIAGNÓSTICO NECESSÁRIO

Execute este SQL no Supabase para diagnosticar:

```sql
-- 1. Verificar se a coluna applications_count existe
SELECT 
    CASE 
        WHEN EXISTS (
            SELECT 1 
            FROM information_schema.columns 
            WHERE table_name = 'jobs' 
              AND column_name = 'applications_count'
              AND table_schema = 'public'
        ) 
        THEN '✅ Coluna applications_count EXISTE'
        ELSE '❌ Coluna applications_count NÃO EXISTE'
    END as status;

-- 2. Verificar se o trigger existe
SELECT 
    CASE 
        WHEN EXISTS (
            SELECT 1 
            FROM information_schema.triggers 
            WHERE trigger_name = 'update_job_applications_count_trigger'
              AND event_object_table = 'applications'
        ) 
        THEN '✅ Trigger EXISTE'
        ELSE '❌ Trigger NÃO EXISTE'
    END as status;

-- 3. Verificar se a função existe
SELECT 
    CASE 
        WHEN EXISTS (
            SELECT 1 
            FROM information_schema.routines 
            WHERE routine_name = 'update_job_applications_count'
              AND routine_schema = 'public'
        ) 
        THEN '✅ Função EXISTE'
        ELSE '❌ Função NÃO EXISTE'
    END as status;

-- 4. Contar candidaturas reais vs applications_count
SELECT 
    j.id,
    j.title,
    j.applications_count as count_campo,
    COUNT(a.id) as count_real,
    CASE 
        WHEN j.applications_count = COUNT(a.id) THEN '✅ CORRETO'
        ELSE '❌ INCORRETO'
    END as status
FROM public.jobs j
LEFT JOIN public.applications a ON j.id = a.job_id
WHERE j.deleted_at IS NULL
GROUP BY j.id, j.title, j.applications_count
ORDER BY j.created_at DESC
LIMIT 10;

-- 5. Verificar candidaturas recentes
SELECT 
    a.id,
    a.job_id,
    j.title,
    a.created_at,
    p.full_name as candidato
FROM public.applications a
JOIN public.jobs j ON a.job_id = j.id
JOIN public.profiles p ON a.applicant_id = p.id
ORDER BY a.created_at DESC
LIMIT 10;
```

## 🛠️ SOLUÇÃO TEMPORÁRIA

Se o trigger não estiver funcionando, execute este SQL para corrigir a contagem:

```sql
-- Corrigir applications_count de todas as vagas
UPDATE public.jobs 
SET applications_count = (
    SELECT COUNT(*) 
    FROM public.applications 
    WHERE applications.job_id = jobs.id
)
WHERE deleted_at IS NULL;
```

## 🔧 SOLUÇÃO DEFINITIVA

Se o trigger não existir, execute este SQL:

```sql
-- Recriar função e trigger para applications_count
CREATE OR REPLACE FUNCTION public.update_job_applications_count()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.jobs 
    SET applications_count = applications_count + 1 
    WHERE id = NEW.job_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.jobs 
    SET applications_count = applications_count - 1 
    WHERE id = OLD.job_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

-- Recriar trigger
DROP TRIGGER IF EXISTS update_job_applications_count_trigger ON public.applications;
CREATE TRIGGER update_job_applications_count_trigger
  AFTER INSERT OR DELETE ON public.applications
  FOR EACH ROW
  EXECUTE FUNCTION public.update_job_applications_count();

-- Corrigir contagem atual
UPDATE public.jobs 
SET applications_count = (
    SELECT COUNT(*) 
    FROM public.applications 
    WHERE applications.job_id = jobs.id
)
WHERE deleted_at IS NULL;

SELECT '🎉 Trigger e função recriados com sucesso!' as resultado;
```

## 📝 COMO EXECUTAR

1. Acesse o **Supabase Dashboard**
2. Vá em **SQL Editor**
3. Execute primeiro o **DIAGNÓSTICO**
4. Se necessário, execute a **SOLUÇÃO DEFINITIVA**

## ✅ VERIFICAÇÃO

Após executar, teste:
1. Crie uma nova candidatura
2. Verifique se o número no botão "Ver Candidatos" aumenta
3. Delete uma candidatura e veja se o número diminui
