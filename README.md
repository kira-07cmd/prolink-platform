# 🚀 ProLink Social

Uma rede social profissional construída com Next.js 14, TypeScript, Supabase e Tailwind CSS. O ProLink Social oferece funcionalidades completas de rede social incluindo feed, chat em tempo real, conexões profissionais, vagas de emprego e perfis personalizados (pessoais e empresariais).

## 📋 Índice

- [Pré-requisitos](#-pré-requisitos)
- [Instalação](#-instalação)
- [Configuração do Ambiente](#-configuração-do-ambiente)
- [Configuração do Banco de Dados](#-configuração-do-banco-de-dados)
- [Executando o Projeto](#-executando-o-projeto)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Scripts Disponíveis](#-scripts-disponíveis)

## 🔧 Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- **Node.js** 18.x ou superior
- **npm** ou **pnpm** ou **yarn**
- Conta no [Supabase](https://supabase.com) (gratuita)
- **Git** (para clonar o repositório)

## 📦 Instalação

1. **Clone o repositório:**
```bash
git clone <url-do-repositório>
cd prolink
```

2. **Instale as dependências:**
```bash
npm install
# ou
pnpm install
# ou
yarn install
```

## ⚙️ Configuração do Ambiente

1. **Crie um arquivo `.env.local` na raiz do projeto:**
```bash
cp .env.example .env.local
```

2. **Configure as variáveis de ambiente:**

Abra o arquivo `.env.local` e preencha com as credenciais do seu projeto Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=sua-url-do-supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon-key
SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key
```

### 📍 Onde encontrar as credenciais do Supabase:

1. Acesse o [Supabase Dashboard](https://supabase.com/dashboard)
2. Selecione seu projeto (ou crie um novo)
3. Vá em **Settings** → **API**
4. Copie:
   - **URL**: `Project URL`
   - **anon key**: `anon public` (chave pública)
   - **service_role key**: `service_role` (chave privada - mantenha segura!)

## 🗄️ Configuração do Banco de Dados

O ProLink Social requer a execução de scripts SQL para configurar o banco de dados. Todos os scripts estão na pasta `/scripts` e devem ser executados **na ordem numérica**.

### Passo a Passo:

1. **Acesse o SQL Editor do Supabase:**
   - No Dashboard do Supabase, clique em **SQL Editor** no menu lateral
   - Clique em **New query**

2. **Execute os scripts na ordem:**
   - Execute cada script de `001` até `038` na ordem numérica
   - Veja a ordem completa em [`scripts/README.md`](./scripts/README.md)

3. **Ordem rápida de execução:**
```bash
# Scripts principais (execute na ordem):
001_create_profiles.sql
002_create_posts.sql
003_create_stories.sql
004_create_jobs.sql
005_create_applications.sql
006_create_connections.sql
007_create_conversations.sql
008_create_messages.sql
009_create_likes.sql
010_create_comments.sql
011_create_triggers.sql
013_add_job_post_column.sql
014_create_experiences.sql
015_create_certificates.sql
016_update_experiences_table.sql
017_chat_triggers.sql
018_setup_storage.sql
019_add_professional_title.sql
020_create_notification_settings.sql
021_create_privacy_settings.sql
022_create_appearance_settings.sql
023_fix_search_performance.sql
024_profile_security_policies.sql
025_fix_company_name_column.sql
026_fix_jobs_table.sql
027_create_skills_table.sql
028_fix_jobs_update_policy.sql
029_auto_deactivate_expired_jobs.sql
030_add_student_experience_level.sql
031_add_deleted_at_columns.sql
032_email_confirmation_search_filter.sql
033_fix_auth_relation_search.sql
034_fix_search_profiles_function.sql
035_add_phone_field.sql
036_add_about_fields.sql
037_create_education_table.sql
038_add_start_date_to_education.sql
```

> ⚠️ **Importante:** Todos os scripts são **idempotentes** (podem ser executados múltiplas vezes sem erro). Execute-os na ordem numérica para evitar erros de dependência.

### Configuração do Storage

Após executar o script `018_setup_storage.sql`, configure o bucket de storage:

1. No Supabase Dashboard, vá em **Storage**
2. Verifique se o bucket `profile-images` foi criado
3. Configure as políticas de acesso conforme necessário

## 🚀 Executando o Projeto

### Modo Desenvolvimento

```bash
npm run dev
# ou
pnpm dev
# ou
yarn dev
```

O projeto estará disponível em: **http://localhost:3000**

### Modo Produção

1. **Build do projeto:**
```bash
npm run build
```

2. **Iniciar servidor de produção:**
```bash
npm start
```

### Linting

```bash
npm run lint
```

## 📁 Estrutura do Projeto

```
prolink/
├── app/                    # App Router do Next.js 14
│   ├── auth/              # Páginas de autenticação
│   ├── chat/              # Sistema de chat
│   ├── connections/       # Conexões de rede
│   ├── home/              # Feed principal
│   ├── jobs/              # Vagas de emprego
│   ├── profile/           # Perfis de usuário
│   └── settings/           # Configurações
├── components/             # Componentes React
│   ├── ui/               # Componentes base (shadcn/ui)
│   ├── chat/             # Componentes de chat
│   ├── feed/             # Componentes do feed
│   ├── jobs/             # Componentes de vagas
│   └── profile/           # Componentes de perfil
├── hooks/                 # Custom hooks
├── lib/                   # Utilitários e configurações
│   └── supabase/         # Clientes Supabase
├── scripts/               # Scripts SQL de migração
│   ├── 001-038_*.sql    # Scripts principais
│   └── _archive_debug/   # Scripts de debug/teste
├── public/                # Arquivos estáticos
└── styles/                # Estilos globais
```

## 🛠️ Tecnologias Utilizadas

### Frontend
- **Next.js 14** - Framework React com App Router
- **TypeScript** - Tipagem estática
- **Tailwind CSS** - Framework CSS utilitário
- **Radix UI** - Componentes acessíveis
- **shadcn/ui** - Sistema de design
- **React Hook Form** - Gerenciamento de formulários
- **Zod** - Validação de schemas
- **date-fns** - Manipulação de datas

### Backend & Database
- **Supabase** - Backend-as-a-Service
- **PostgreSQL** - Banco de dados
- **Row Level Security (RLS)** - Segurança a nível de linha
- **Supabase Realtime** - Dados em tempo real

### Autenticação
- **Supabase Auth** - Sistema de autenticação
- **Middleware** - Proteção de rotas

## 📜 Scripts Disponíveis

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Inicia servidor de desenvolvimento |
| `npm run build` | Cria build de produção |
| `npm start` | Inicia servidor de produção |
| `npm run lint` | Executa o linter |

## 🔐 Segurança

- Todas as tabelas usam **Row Level Security (RLS)**
- Políticas de segurança configuradas para cada tabela
- Autenticação obrigatória para operações sensíveis
- Variáveis de ambiente não devem ser commitadas

## 📝 Notas Importantes

- ⚠️ **Nunca** commite o arquivo `.env.local` no repositório
- ✅ Todos os scripts SQL são idempotentes (podem ser executados múltiplas vezes)
- 🔒 Mantenha a `SUPABASE_SERVICE_ROLE_KEY` segura (não exponha publicamente)
- 📊 Execute os scripts SQL na ordem numérica para evitar erros

## 🐛 Troubleshooting

### Erro: "relation does not exist"
- **Causa:** Scripts SQL não foram executados ou foram executados fora de ordem
- **Solução:** Execute os scripts na ordem numérica (001 → 038)

### Erro: "permission denied"
- **Causa:** Políticas RLS bloqueando acesso
- **Solução:** Verifique se as políticas foram criadas corretamente nos scripts SQL

### Erro: "Invalid API key"
- **Causa:** Variáveis de ambiente não configuradas corretamente
- **Solução:** Verifique o arquivo `.env.local` e as credenciais do Supabase

### Imagens não aparecem
- **Causa:** Storage não configurado ou bucket não público
- **Solução:** Execute o script `018_setup_storage.sql` e configure o bucket como público

## 📚 Documentação Adicional

- [Scripts de Migração](./scripts/README.md) - Documentação completa dos scripts SQL
- [Supabase Docs](https://supabase.com/docs) - Documentação oficial do Supabase
- [Next.js Docs](https://nextjs.org/docs) - Documentação oficial do Next.js

## 🤝 Contribuindo

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'feat: Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto é privado e proprietário.

## 👥 Autores

- **João Vitor** - Desenvolvimento inicial

---

⭐ Se este projeto foi útil para você, considere dar uma estrela!





