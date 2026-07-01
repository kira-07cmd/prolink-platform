# Scripts de Migração do Banco de Dados - ProLink Social

Este diretório contém todos os scripts SQL necessários para configurar o banco de dados do ProLink Social. Os scripts devem ser executados **na ordem numérica** (001, 002, 003...).

## 📋 Ordem de Execução

### Fase 1: Tabelas Base (001-011)
1. **001_create_profiles.sql** - Tabela de perfis (base para todas as outras)
2. **002_create_posts.sql** - Tabela de posts do feed
3. **003_create_stories.sql** - Tabela de stories
4. **004_create_jobs.sql** - Tabela de vagas de emprego
5. **005_create_applications.sql** - Tabela de candidaturas (depende de jobs)
6. **006_create_connections.sql** - Tabela de conexões entre usuários
7. **007_create_conversations.sql** - Tabela de conversas do chat
8. **008_create_messages.sql** - Tabela de mensagens (depende de conversations)
9. **009_create_likes.sql** - Tabela de curtidas (depende de posts)
10. **010_create_comments.sql** - Tabela de comentários (depende de posts)
11. **011_create_triggers.sql** - Triggers gerais do sistema

### Fase 2: Adições Especiais (013)
12. **013_add_job_post_column.sql** - Adiciona coluna is_job_post à tabela posts

### Fase 3: Funcionalidades de Perfil (014-016, 027, 037-038)
13. **014_create_experiences.sql** - Tabela de experiências profissionais
14. **015_create_certificates.sql** - Tabela de certificados
15. **016_update_experiences_table.sql** - Atualiza tabela experiences com novos campos
16. **027_create_skills_table.sql** - Tabela de habilidades (executar após 016)
17. **037_create_education_table.sql** - Tabela de formações acadêmicas (executar após 027)
18. **038_add_start_date_to_education.sql** - Adiciona campo start_date à tabela education (executar após 037)

### Fase 4: Triggers e Storage (017-018)
19. **017_chat_triggers.sql** - Triggers específicos do chat
20. **018_setup_storage.sql** - Configuração de storage para arquivos

### Fase 5: Configurações e Campos Adicionais (019-022)
21. **019_add_professional_title.sql** - Adiciona campo professional_title ao perfil
22. **020_create_notification_settings.sql** - Tabela de configurações de notificações
23. **021_create_privacy_settings.sql** - Tabela de configurações de privacidade
24. **022_create_appearance_settings.sql** - Tabela de configurações de aparência

### Fase 6: Melhorias e Correções (023-031)
25. **023_fix_search_performance.sql** - Otimizações de busca
26. **024_profile_security_policies.sql** - Políticas de segurança de perfil
27. **025_fix_company_name_column.sql** - Correção de coluna company_name
28. **026_fix_jobs_table.sql** - Correções na tabela jobs
29. **028_fix_jobs_update_policy.sql** - Correção de política de atualização de jobs
30. **029_auto_deactivate_expired_jobs.sql** - Função para desativar vagas expiradas
31. **030_add_student_experience_level.sql** - Adiciona nível "Estudante" às vagas
32. **031_add_deleted_at_columns.sql** - Adiciona colunas deleted_at para soft delete

### Fase 7: Busca e Filtros (032-034)
33. **032_email_confirmation_search_filter.sql** - Filtro de busca por email confirmado
34. **033_fix_auth_relation_search.sql** - Correção de relação auth na busca
35. **034_fix_search_profiles_function.sql** - Correção de função de busca de perfis

### Fase 8: Campos de Perfil Adicionais (035-036)
36. **035_add_phone_field.sql** - Adiciona campo phone ao perfil
37. **036_add_about_fields.sql** - Adiciona campos about, skills e languages ao perfil

## ⚠️ Importante

- **NÃO execute o script 012_seed_data.sql** em produção - ele contém dados de teste
- Execute os scripts **na ordem numérica** para evitar erros de dependência
- Todos os scripts são **idempotentes** (podem ser executados múltiplas vezes sem erro)
- Use `IF NOT EXISTS` e verificações para evitar erros de duplicação

## 🚀 Como Executar

### No Supabase Dashboard:
1. Acesse o SQL Editor
2. Execute cada script na ordem (001, 002, 003...)
3. Verifique se não há erros após cada execução

### Via CLI (psql):
```bash
for script in scripts/*.sql; do
  if [[ "$script" != *"seed_data"* ]] && [[ "$script" != *"_archive"* ]]; then
    echo "Executando $script..."
    psql $DATABASE_URL -f "$script"
  fi
done
```

## 📁 Estrutura

- **scripts/** - Scripts de migração principais (executar nesta ordem)
- **scripts/_archive_debug/** - Scripts de debug/teste (não executar em produção)

## 🔍 Verificação Pós-Execução

Após executar todos os scripts, verifique:

1. ✅ Todas as tabelas foram criadas
2. ✅ Todas as políticas RLS estão ativas
3. ✅ Todos os índices foram criados
4. ✅ Todas as funções e triggers estão funcionando

## 📝 Notas

- Scripts de **debug/teste** estão em `_archive_debug/` e não devem ser executados
- O script **012_seed_data.sql** contém dados de exemplo e está em `_archive_debug/` - é opcional e não deve ser executado em produção
- Alguns scripts podem ter dependências entre si - sempre siga a ordem numérica
- **Total de scripts principais**: 37 scripts (001-011, 013-038)
- Scripts devem ser executados **sequencialmente** na ordem numérica para garantir que todas as dependências sejam satisfeitas

## 📊 Resumo da Organização

### Scripts Principais (001-038)
- **37 scripts** numerados na pasta `/scripts`
- Executar na ordem: 001 → 002 → 003 → ... → 038
- Todos os scripts são **idempotentes** (podem ser executados múltiplas vezes)
- Estes são os scripts de **migração oficial** do projeto

### Scripts de Debug/Teste/Correção
- Scripts em `/scripts/_archive_debug/` e `/scripts/_archive_debug/md_extracted/`
- **NÃO executar** em produção
- Incluem:
  - Scripts de teste e debug
  - Scripts de correção temporária
  - Dados de exemplo (seed_data)
  - Scripts extraídos de arquivos .md que são apenas correções

### Arquivos .md Arquivados
- Arquivos `.md` movidos para `/scripts/_archive_md/`
- Estes arquivos foram processados e seu SQL foi extraído para scripts .sql
- Mantidos apenas para referência histórica
- Não são scripts executáveis

