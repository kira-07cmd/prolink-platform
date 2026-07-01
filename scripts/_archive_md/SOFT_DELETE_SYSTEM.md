# Sistema de Soft Delete com deleted_at

## 📋 Visão Geral

Implementação completa de soft delete usando a coluna `deleted_at` para separar o conceito de "desativar" do conceito de "deletar".

## 🎯 Conceitos

### **Desativar (is_active = false)**
- ✅ Vaga temporariamente fora do ar
- ✅ Pode ser reativada facilmente
- ✅ Útil para pausar recrutamento
- ✅ Aparece em "Gerenciar minhas Vagas"

### **Deletar (deleted_at != null)**
- ✅ Vaga marcada como removida
- ✅ Não aparece em nenhuma listagem
- ✅ Dados preservados para auditoria
- ✅ Exclusão lógica, não física

## 🔧 Implementação

### **1. Script SQL** (`039_add_deleted_at_columns.sql`)

Adiciona coluna `deleted_at` em:
- ✅ jobs
- ✅ posts
- ✅ profiles
- ✅ connections
- ✅ applications
- ✅ comments

### **2. Políticas RLS Atualizadas**

**JOBS - SELECT (público):**
```sql
deleted_at IS NULL 
AND is_active = true 
AND (expires_at IS NULL OR expires_at > now())
```

**JOBS - SELECT (empresa):**
```sql
auth.uid() = company_id 
AND deleted_at IS NULL
```

**JOBS - UPDATE:**
```sql
USING: auth.uid() = company_id AND deleted_at IS NULL
WITH CHECK: auth.uid() = company_id AND deleted_at IS NULL
```

### **3. Função deleteJob Atualizada**

```typescript
// Antes:
.update({ is_active: false })  ❌

// Depois:
.update({ deleted_at: new Date().toISOString() })  ✅
```

## 📊 Estados Possíveis de uma Vaga

| is_active | deleted_at | Status | Visível em | Ações Disponíveis |
|-----------|------------|--------|------------|-------------------|
| true | null | ✅ Ativa | Todas as listas | Desativar, Deletar |
| false | null | ⏸️ Pausada | Minhas vagas | Reativar, Deletar |
| true | data | 🗑️ Deletada (erro) | Nenhuma | - |
| false | data | 🗑️ Deletada | Nenhuma | - |

## 🔄 Fluxo de Gerenciamento

### **Cenário 1: Pausar Recrutamento Temporariamente**
```
Vaga Ativa → [Desativar Vaga] → is_active = false
                                  ↓
                           Ainda aparece em "minhas vagas"
                                  ↓
                           [Reativar Vaga] → is_active = true
```

### **Cenário 2: Remover Vaga Permanentemente**
```
Vaga (ativa ou inativa) → [Deletar Vaga] → Confirmar → deleted_at = now()
                                                         ↓
                                                  Não aparece em nenhuma lista
                                                         ↓
                                                  Dados preservados no banco
```

## 🎨 Interface do Usuário

### **Modo "Ver Todas as Vagas"**
- Mostra apenas vagas: `deleted_at IS NULL AND is_active = true`
- Botões: "Candidatar-se", "Salvar vaga"

### **Modo "Gerenciar minhas Vagas"**
- Mostra vagas: `company_id = userId AND deleted_at IS NULL`
- Inclui vagas ativas (is_active = true) E inativas (is_active = false)

**Vaga Ativa:**
- Badge: 🟢 "Ativa"
- Botões: 🟡 "Desativar Vaga", 🔴 "Deletar Vaga"

**Vaga Inativa:**
- Badge: ⚪ "Inativa"
- Botões: 🟢 "Reativar Vaga", 🔴 "Deletar Vaga"

## 📝 Exemplos de Uso

### **Pausar Vaga Temporariamente**
1. Entre em "Gerenciar minhas Vagas"
2. Encontre a vaga ativa
3. Clique em "Desativar Vaga"
4. Vaga fica inativa mas ainda aparece na lista
5. Badge muda para "Inativa"
6. Botões mudam para "Reativar" e "Deletar"

### **Reativar Vaga**
1. Entre em "Gerenciar minhas Vagas"
2. Encontre a vaga inativa
3. Clique em "Reativar Vaga"
4. Vaga volta a aparecer na listagem pública
5. Badge muda para "Ativa"

### **Deletar Vaga Permanentemente**
1. Entre em "Gerenciar minhas Vagas"
2. Encontre a vaga (ativa ou inativa)
3. Clique em "Deletar Vaga"
4. Digite "deletar" para confirmar
5. Vaga some de todas as listas
6. Dados permanecem no banco com `deleted_at` preenchido

## 🔍 Queries Úteis

### **Ver Vagas Deletadas (Admin)**
```sql
SELECT id, title, company_name, is_active, deleted_at
FROM public.jobs
WHERE deleted_at IS NOT NULL
ORDER BY deleted_at DESC;
```

### **Restaurar Vaga Deletada (Admin)**
```sql
UPDATE public.jobs
SET deleted_at = NULL
WHERE id = 'job-id-aqui';
```

### **Estatísticas de Vagas**
```sql
SELECT 
  COUNT(*) FILTER (WHERE deleted_at IS NULL AND is_active = true) as ativas,
  COUNT(*) FILTER (WHERE deleted_at IS NULL AND is_active = false) as inativas,
  COUNT(*) FILTER (WHERE deleted_at IS NOT NULL) as deletadas,
  COUNT(*) as total
FROM public.jobs;
```

## 🚀 Benefícios

1. ✅ **Separação Clara**: Desativar ≠ Deletar
2. ✅ **Dados Preservados**: Nada é removido fisicamente
3. ✅ **Auditoria**: Rastreamento completo de ações
4. ✅ **Flexibilidade**: Pausar, reativar ou deletar
5. ✅ **LGPD/GDPR**: Compliance com regulamentações
6. ✅ **Performance**: Índices otimizados
7. ✅ **Segurança**: RLS impede acesso a deletados

## 📋 Checklist de Implementação

- [x] Script SQL criado
- [x] Coluna deleted_at adicionada
- [x] Políticas RLS atualizadas
- [x] Função deleteJob usa deleted_at
- [x] Interface Job atualizada
- [x] Desativar/Reativar separado de Deletar
- [ ] Executar script no Supabase
- [ ] Testar fluxo completo

## ⚠️ Importante

Execute o script `039_add_deleted_at_columns.sql` no Supabase Dashboard antes de usar o sistema de delete.

## 🧪 Como Testar

1. **Execute o script SQL**
2. **Crie uma vaga** como empresa
3. **Vá em "Gerenciar minhas Vagas"**
4. **Teste Desativar**: Vaga fica inativa mas ainda aparece
5. **Teste Reativar**: Vaga volta a ficar ativa
6. **Teste Deletar**: Vaga some completamente
7. **Verifique no banco**: deleted_at está preenchido

