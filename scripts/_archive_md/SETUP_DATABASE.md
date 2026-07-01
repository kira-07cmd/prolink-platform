# 🗄️ Guia de Configuração do Banco de Dados - ProLink Social

Este guia mostra como executar todos os scripts SQL necessários para configurar o banco de dados do ProLink Social no Supabase.

## 📋 Pré-requisitos

- ✅ Conta no Supabase
- ✅ Projeto criado no Supabase
- ✅ Acesso de administrador ao projeto
- ✅ Autenticação configurada

## 🚀 Como Executar os Scripts

### **Passo 1: Acessar o SQL Editor**
1. Entre no [Supabase Dashboard](https://supabase.com/dashboard)
2. Selecione seu projeto
3. No menu lateral, clique em **"SQL Editor"**
4. Clique em **"New query"**

### **Passo 2: Executar Scripts na Ordem Correta**

#### **🔹 Script 1: Perfis (Base)**
```sql
-- Execute o conteúdo do arquivo: 001_create_profiles.sql
```
**Por que primeiro?** Todas as outras tabelas dependem da tabela `profiles`.

#### **🔹 Script 2: Posts**
```sql
-- Execute o conteúdo do arquivo: 002_create_posts.sql
```

#### **🔹 Script 3: Stories**
```sql
-- Execute o conteúdo do arquivo: 003_create_stories.sql
```

#### **🔹 Script 4: Jobs (Atualizado)**
```sql
-- Execute o conteúdo do arquivo: 004_create_jobs.sql
```

#### **🔹 Script 5: Applications**
```sql
-- Execute o conteúdo do arquivo: 005_create_applications.sql
```

#### **🔹 Script 6: Connections**
```sql
-- Execute o conteúdo do arquivo: 006_create_connections.sql
```

#### **🔹 Script 7: Conversations (Chat)**
```sql
-- Execute o conteúdo do arquivo: 007_create_conversations.sql
```

#### **🔹 Script 8: Messages (Chat)**
```sql
-- Execute o conteúdo do arquivo: 008_create_messages.sql
```

#### **🔹 Script 9: Likes**
```sql
-- Execute o conteúdo do arquivo: 009_create_likes.sql
```

#### **🔹 Script 10: Comments**
```sql
-- Execute o conteúdo do arquivo: 010_create_comments.sql
```

#### **🔹 Script 11: Triggers**
```sql
-- Execute o conteúdo do arquivo: 011_create_triggers.sql
```

#### **🔹 Script 12: Experiences (Perfil)**
```sql
-- Execute o conteúdo do arquivo: 015_create_experiences.sql
```

#### **🔹 Script 13: Certificates (Perfil)**
```sql
-- Execute o conteúdo do arquivo: 016_create_certificates.sql
```

#### **🔹 Script 14: Chat Triggers**
```sql
-- Execute o conteúdo do arquivo: 017_chat_triggers.sql
```

## 🎯 **Alternativa: Script Consolidado**

Se preferir executar tudo de uma vez, use o script consolidado:

### **Script Completo (Recomendado)**
```sql
-- Execute o conteúdo do arquivo: 020_setup_chat_complete.sql
-- Este script já inclui as tabelas de chat
```

## 📊 **Verificação Pós-Execução**

### **1. Verificar Tabelas Criadas**
No **Table Editor** do Supabase, você deve ver:
```
public/
├── profiles
├── posts
├── stories
├── jobs
├── applications
├── connections
├── conversations
├── messages
├── likes
├── comments
├── experiences
└── certificates
```

### **2. Verificar Políticas RLS**
No **Authentication** → **Policies**, verifique se todas as políticas foram criadas.

### **3. Testar no Aplicativo**
1. Acesse `/chat` e execute o debug
2. Teste criar uma nova conversa
3. Verifique se todas as funcionalidades estão funcionando

## ⚠️ **Problemas Comuns**

### **Erro: "relation does not exist"**
- **Causa**: Scripts executados fora de ordem
- **Solução**: Execute os scripts na ordem correta

### **Erro: "permission denied"**
- **Causa**: Sem permissão de administrador
- **Solução**: Use a conta principal do projeto

### **Erro: "duplicate key"**
- **Causa**: Script executado mais de uma vez
- **Solução**: Use `IF NOT EXISTS` nos scripts

## 🔧 **Scripts de Teste**

### **Testar Chat**
```sql
-- Execute: 018_test_chat_tables.sql
```

### **Dados de Teste**
```sql
-- Execute: 012_seed_data.sql (opcional)
```

## 📝 **Notas Importantes**

1. **Ordem é crucial**: Execute os scripts na ordem numérica
2. **Backup**: Faça backup antes de executar em produção
3. **Teste**: Sempre teste em ambiente de desenvolvimento primeiro
4. **RLS**: Todas as tabelas têm Row Level Security habilitado
5. **Triggers**: Alguns scripts criam triggers automáticos

## 🎉 **Após a Execução**

Quando todos os scripts forem executados com sucesso:
- ✅ Todas as funcionalidades do chat estarão ativas
- ✅ Sistema de vagas funcionará corretamente
- ✅ Perfis poderão adicionar experiências e certificados
- ✅ Sistema de conexões estará operacional
- ✅ Feed e posts funcionarão normalmente

## 🆘 **Suporte**

Se encontrar problemas:
1. Verifique os logs no SQL Editor
2. Execute o debug no aplicativo
3. Verifique se todas as tabelas foram criadas
4. Confirme se as políticas RLS estão ativas
