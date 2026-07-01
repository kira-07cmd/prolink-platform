# ProLink - Setup Instructions

## Environment Variables

### No v0 (Atual)
As variáveis de ambiente já estão configuradas automaticamente. Não é necessário arquivo .env.

### Fora do v0 (Deploy próprio)
1. Copie `.env.example` para `.env.local`
2. Preencha com os valores do seu projeto Supabase
3. Obtenha os valores em: https://supabase.com/dashboard/project/[seu-project-id]/settings/api

## Variáveis Necessárias

| Variável | Descrição | Onde encontrar |
|----------|-----------|----------------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase | Dashboard > Settings > API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave pública anônima | Dashboard > Settings > API |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave de serviço (privada) | Dashboard > Settings > API |

## Scripts do Banco de Dados

Execute os scripts na pasta `/scripts/` no SQL Editor do Supabase:
1. `001_create_profiles.sql` - Tabela de perfis
2. `002_create_posts.sql` - Tabela de posts
3. ... (execute todos em ordem)

## Instalação Local

\`\`\`bash
npm install
npm run dev
\`\`\`

Acesse: http://localhost:3000
