# Sistema de Expiração de Vagas

## 📋 Funcionalidades Implementadas

### 1. **Data de Expiração no Formulário**
- ✅ Campo de data no modal de criação de vagas
- ✅ Validação de data mínima (não permite datas passadas)
- ✅ Campo opcional (vagas sem data não expiram)
- ✅ Descrição clara para o usuário

### 2. **Botão de Desativar Vaga**
- ✅ Botão "Desativar Vaga" (amarelo) para empresas
- ✅ Desativa a vaga imediatamente
- ✅ Não requer confirmação (ação reversível)
- ✅ Toast de feedback ao desativar

### 3. **Desativação Automática**
- ✅ Política RLS que filtra vagas expiradas automaticamente
- ✅ Função SQL para desativar vagas expiradas
- ✅ Suporte para agendamento com pg_cron (opcional)

## 🎯 Como Funciona

### **Criação de Vaga com Expiração**

1. Empresa abre modal de criação
2. Preenche todos os campos obrigatórios
3. Define data de expiração (opcional)
4. Vaga é criada com `expires_at` definido

### **Desativação Manual**

1. Empresa visualiza suas vagas
2. Vê botões "Desativar Vaga" e "Deletar Vaga"
3. Clica em "Desativar Vaga"
4. Vaga é marcada como `is_active: false`
5. Vaga desaparece da listagem pública

### **Desativação Automática**

**Método 1: Política RLS (Implementado)**
- Vagas expiradas não aparecem nas consultas
- Filtro automático: `expires_at > now()`
- Sem necessidade de cron job
- Mais eficiente para poucos registros

**Método 2: Função Agendada (Opcional)**
- Requer extensão `pg_cron` no Supabase
- Executa diariamente à meia-noite
- Atualiza campo `is_active` para `false`
- Melhor para muitos registros

## 🚀 Configuração

### **Passo 1: Executar Script SQL**

Execute o script `037_auto_deactivate_expired_jobs.sql` no Supabase:

```bash
# No Supabase Dashboard:
# 1. Vá para SQL Editor
# 2. Cole o conteúdo do script
# 3. Execute
```

### **Passo 2: (Opcional) Habilitar pg_cron**

Se quiser desativação automática via cron:

1. Vá para **Database > Extensions** no Supabase
2. Procure por **pg_cron**
3. Clique em **Enable**
4. Descomente as linhas de agendamento no script
5. Execute novamente o script

## 📊 Estrutura de Dados

### **Campo expires_at**

```typescript
expires_at?: string  // ISO 8601 timestamp ou null
```

**Exemplos:**
- `null` - Vaga sem expiração
- `"2024-12-31T23:59:59Z"` - Expira em 31/12/2024

### **Política RLS Atualizada**

```sql
CREATE POLICY "jobs_select_active"
  ON public.jobs FOR SELECT
  USING (
    is_active = true 
    AND (expires_at IS NULL OR expires_at > now())
  );
```

## 🎨 Interface do Usuário

### **Para Empresas (Donos da Vaga)**

**Botões Disponíveis:**
1. 🟡 **Desativar Vaga** - Desativa imediatamente
2. 🔴 **Deletar Vaga** - Remove permanentemente (soft delete)

**Formulário de Criação:**
- Campo "Escolha a data de expiração da vaga"
- Tipo: `date`
- Mínimo: Data atual
- Opcional: Pode deixar em branco

### **Para Candidatos**

**Botões Disponíveis:**
1. 🟣 **Candidatar-se** - Envia candidatura
2. 🤍 **Salvar vaga** - Salva para depois

## 🔍 Verificação de Vagas Expiradas

### **Query SQL para Verificar**

```sql
SELECT 
  id,
  title,
  company_name,
  expires_at,
  is_active,
  CASE 
    WHEN expires_at IS NULL THEN 'Sem expiração'
    WHEN expires_at > now() THEN 'Ativa'
    ELSE 'Expirada'
  END as status
FROM public.jobs
WHERE expires_at IS NOT NULL
ORDER BY expires_at DESC;
```

### **Executar Desativação Manual**

```sql
SELECT deactivate_expired_jobs();
```

## 🧪 Como Testar

### **Teste 1: Criar Vaga com Expiração**

1. Login como empresa
2. Criar nova vaga
3. Definir data de expiração (ex: amanhã)
4. Salvar vaga
5. Verificar que vaga aparece na listagem

### **Teste 2: Desativar Manualmente**

1. Visualizar vaga criada
2. Clicar em "Desativar Vaga"
3. Verificar toast de sucesso
4. Confirmar que vaga sumiu da listagem

### **Teste 3: Expiração Automática**

1. Criar vaga com data de expiração passada
2. Executar `SELECT deactivate_expired_jobs()`
3. Verificar que vaga foi desativada
4. Confirmar que não aparece mais na listagem

### **Teste 4: Vaga Sem Expiração**

1. Criar vaga sem definir data
2. Verificar que vaga permanece ativa
3. Confirmar que não expira automaticamente

## 📝 Notas Importantes

### **Diferença entre Desativar e Deletar**

| Ação | is_active | Dados | Reversível |
|------|-----------|-------|------------|
| **Desativar** | false | Mantidos | ✅ Sim |
| **Deletar** | false | Mantidos | ✅ Sim (soft delete) |

**Ambas as ações fazem soft delete!**

### **Timezone**

- Todas as datas são armazenadas em UTC
- Conversão automática pelo Supabase
- Comparações usam `timezone('utc'::text, now())`

### **Performance**

- Política RLS é eficiente para < 10k vagas
- Para > 10k vagas, considere usar pg_cron
- Índice em `expires_at` melhora performance

## 🔧 Manutenção

### **Reativar Vaga Manualmente**

```sql
UPDATE public.jobs
SET is_active = true,
    updated_at = now()
WHERE id = 'job-id-aqui';
```

### **Estender Data de Expiração**

```sql
UPDATE public.jobs
SET expires_at = '2024-12-31T23:59:59Z',
    updated_at = now()
WHERE id = 'job-id-aqui';
```

### **Remover Data de Expiração**

```sql
UPDATE public.jobs
SET expires_at = NULL,
    updated_at = now()
WHERE id = 'job-id-aqui';
```

## 🎉 Benefícios

1. ✅ **Gestão Automática** - Vagas expiram sozinhas
2. ✅ **Controle Manual** - Empresa pode desativar quando quiser
3. ✅ **Flexibilidade** - Data de expiração é opcional
4. ✅ **Histórico** - Dados preservados (soft delete)
5. ✅ **Performance** - Filtro eficiente via RLS
6. ✅ **UX** - Interface clara e intuitiva

## 🚨 Troubleshooting

### **Vaga não expira automaticamente**

1. Verificar se política RLS está ativa
2. Executar função manual: `SELECT deactivate_expired_jobs()`
3. Verificar se `expires_at` está no formato correto

### **Botão de desativar não aparece**

1. Verificar se usuário é dono da vaga
2. Confirmar que `userId === job.company_id`
3. Verificar console para erros

### **Erro ao desativar vaga**

1. Verificar política RLS de UPDATE
2. Executar script `036_fix_jobs_update_policy.sql`
3. Verificar logs no console do navegador

