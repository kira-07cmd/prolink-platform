# 🚨 EXECUTE ESTE SCRIPT AGORA

## ⚠️ Você está com erro ao deletar vagas?

**Erro:** `"code": "42501", "message": "new row violates row-level security policy"`

## ✅ SOLUÇÃO RÁPIDA

### **Execute o Script 045:**

1. **Abra Supabase Dashboard**
2. **Vá para SQL Editor** (menu lateral esquerdo)
3. **Cole TODO o código abaixo:**

```sql
-- COPIE DAQUI ⬇️

-- Adicionar deleted_at se não existir
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'jobs' 
    AND column_name = 'deleted_at' 
    AND table_schema = 'public'
  ) THEN
    ALTER TABLE public.jobs ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;
  END IF;
END $$;

-- Criar índice
CREATE INDEX IF NOT EXISTS jobs_deleted_at_idx ON public.jobs(deleted_at);

-- REMOVER TODAS as políticas
DROP POLICY IF EXISTS "jobs_select_active" ON public.jobs;
DROP POLICY IF EXISTS "jobs_select_own_company" ON public.jobs;
DROP POLICY IF EXISTS "jobs_select_all" ON public.jobs;
DROP POLICY IF EXISTS "jobs_insert_company" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update_company" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update_own" ON public.jobs;
DROP POLICY IF EXISTS "jobs_update" ON public.jobs;
DROP POLICY IF EXISTS "jobs_delete_company" ON public.jobs;

-- RECRIAR políticas corretas

-- SELECT público
CREATE POLICY "jobs_select_active"
  ON public.jobs FOR SELECT
  USING (
    deleted_at IS NULL 
    AND is_active = true 
    AND (expires_at IS NULL OR expires_at > timezone('utc'::text, now()))
  );

-- SELECT empresa
CREATE POLICY "jobs_select_own_company"
  ON public.jobs FOR SELECT
  USING (
    auth.uid() = company_id 
    AND deleted_at IS NULL
  );

-- INSERT empresa
CREATE POLICY "jobs_insert_company"
  ON public.jobs FOR INSERT
  WITH CHECK (
    auth.uid() = company_id 
    AND EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() 
      AND account_type = 'company'
    )
  );

-- UPDATE empresa (CRÍTICO!)
CREATE POLICY "jobs_update_company"
  ON public.jobs FOR UPDATE
  USING (auth.uid() = company_id)
  WITH CHECK (auth.uid() = company_id);

-- DELETE empresa
CREATE POLICY "jobs_delete_company"
  ON public.jobs FOR DELETE
  USING (auth.uid() = company_id);

-- ATÉ AQUI ⬆️
```

4. **Clique em RUN** (botão verde no canto inferior direito)
5. **Aguarde mensagem de sucesso**
6. **Volte na aplicação e teste deletar uma vaga**

## 🎯 Isso Vai Resolver:

- ✅ Erro 42501 ao deletar
- ✅ Soft delete com deleted_at
- ✅ Políticas RLS corretas
- ✅ Todas as operações funcionando

## ⏱️ Tempo Estimado: 10 segundos

## 🧪 Como Testar Após Executar:

1. Recarregue a página /jobs
2. Entre em "Gerenciar minhas Vagas"
3. Clique em "Deletar Vaga"
4. Digite "deletar"
5. Confirme
6. ✅ Deve funcionar sem erros!

## 📞 Se Ainda Não Funcionar:

1. Abra o Console do navegador (F12)
2. Veja os logs detalhados
3. Copie TODA a mensagem de erro
4. Verifique se você está logado com a conta certa

Execute o script e teste! 🚀

