# 🚀 EXECUTAR AGORA - Corrigir Contagem de Candidatos

## ✅ PROBLEMA IDENTIFICADO E CORRIGIDO

O problema era que o campo `applications_count` **não estava sendo incluído** nas consultas SQL do hook `use-jobs.ts`.

**✅ CORREÇÃO APLICADA:**
- Adicionei `applications_count` em todas as consultas de vagas
- Agora o campo será retornado corretamente

## 🔧 CORRIGIR CONTAGEM ATUAL

Execute este SQL no Supabase para corrigir a contagem de todas as vagas existentes:

```sql
-- Corrigir applications_count de todas as vagas
UPDATE public.jobs 
SET applications_count = (
    SELECT COUNT(*) 
    FROM public.applications 
    WHERE applications.job_id = jobs.id
)
WHERE deleted_at IS NULL;

-- Verificar resultado
SELECT 
    j.id,
    j.title,
    j.applications_count,
    COUNT(a.id) as count_real,
    CASE 
        WHEN j.applications_count = COUNT(a.id) THEN '✅ CORRETO'
        ELSE '❌ AINDA INCORRETO'
    END as status
FROM public.jobs j
LEFT JOIN public.applications a ON j.id = a.job_id
WHERE j.deleted_at IS NULL
GROUP BY j.id, j.title, j.applications_count
ORDER BY j.applications_count DESC
LIMIT 10;
```

## 🎯 VERIFICAR TRIGGERS

Se a contagem ainda não atualizar automaticamente, execute:

```sql
-- Verificar se trigger existe
SELECT 
    CASE 
        WHEN EXISTS (
            SELECT 1 
            FROM information_schema.triggers 
            WHERE trigger_name = 'update_job_applications_count_trigger'
              AND event_object_table = 'applications'
        ) 
        THEN '✅ Trigger EXISTE'
        ELSE '❌ Trigger NÃO EXISTE - Execute script abaixo'
    END as status;

-- Se trigger não existir, recriar:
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

DROP TRIGGER IF EXISTS update_job_applications_count_trigger ON public.applications;
CREATE TRIGGER update_job_applications_count_trigger
  AFTER INSERT OR DELETE ON public.applications
  FOR EACH ROW
  EXECUTE FUNCTION public.update_job_applications_count();

SELECT '🎉 Trigger recriado com sucesso!' as resultado;
```

## 📝 COMO EXECUTAR

1. Acesse o **Supabase Dashboard**
2. Vá em **SQL Editor**
3. Execute o SQL de **CORRIGIR CONTAGEM ATUAL**
4. Se necessário, execute o SQL de **VERIFICAR TRIGGERS**

## ✅ TESTE

Após executar:
1. Recarregue a página de vagas
2. O botão "Ver Candidatos" deve mostrar o número correto
3. Teste criando uma nova candidatura
4. O número deve aumentar automaticamente

## 🎉 RESULTADO ESPERADO

- ✅ Contagem correta de candidatos
- ✅ Atualização automática ao criar/deletar candidaturas
- ✅ Botão "Ver Candidatos (X)" funcionando
