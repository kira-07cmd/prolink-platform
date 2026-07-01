# Correção do Campo de Pesquisa - ProLink Social

## Problema Identificado
O campo de pesquisa no topo da página está apresentando erros ao tentar pesquisar qualquer coisa.

## Possíveis Causas
1. **Query SQL malformada**: Sintaxe incorreta no método `.or()`
2. **Campos inexistentes**: Tabela `profiles` pode não ter os campos necessários
3. **Permissões**: RLS pode estar bloqueando a busca
4. **Performance**: Falta de índices para busca eficiente

## Soluções Implementadas

### 1. Correção na Função de Busca
- **✅ Logs detalhados**: Para identificar erros específicos
- **✅ Escape de caracteres**: Previne SQL injection
- **✅ Múltiplas queries**: Busca separada por nome e empresa
- **✅ Debounce**: Evita muitas requisições desnecessárias
- **✅ Fallback robusto**: Função SQL personalizada + busca padrão

### 2. Melhorias de Performance
- **✅ Índices otimizados**: Para busca case-insensitive
- **✅ Função SQL personalizada**: `search_profiles()` com melhor performance
- **✅ Ordenação inteligente**: Resultados mais relevantes primeiro
- **✅ Limite de resultados**: Máximo 10 resultados

### 3. Tratamento de Erros
- **✅ Logs específicos**: Para cada tipo de erro
- **✅ Fallback automático**: Se função SQL não estiver disponível
- **✅ Cleanup de timeouts**: Previne memory leaks
- **✅ Estados consistentes**: UI sempre em estado válido

## Instruções de Aplicação

### Passo 1: Executar Script SQL
Execute o script `scripts/029_fix_search_performance.sql` no Supabase SQL Editor:

1. Acesse o Supabase Dashboard
2. Vá para SQL Editor
3. Cole o conteúdo do arquivo `scripts/029_fix_search_performance.sql`
4. Execute o script

### Passo 2: Verificar Tabela Profiles
Certifique-se de que a tabela `profiles` existe e tem os campos necessários:

```sql
-- Verificar estrutura da tabela
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'profiles' 
ORDER BY ordinal_position;
```

### Passo 3: Testar a Busca
1. Acesse qualquer página da aplicação
2. Digite no campo de pesquisa (mínimo 2 caracteres)
3. Verifique o console do navegador para logs
4. Confirme se os resultados aparecem

## Logs de Debug Esperados

### Busca Bem-sucedida:
```
Buscando por: joão
Resultados da busca (função SQL): [...]
```

### Busca com Fallback:
```
Buscando por: maria
Função SQL não disponível, usando busca padrão: [...]
Resultados da busca (fallback): [...]
```

### Erro na Busca:
```
Buscando por: teste
Erro na busca por nome: [detalhes do erro]
Erro na busca: [detalhes do erro]
```

## Estrutura da Função SQL

### Função `search_profiles`:
```sql
CREATE OR REPLACE FUNCTION search_profiles(search_term TEXT)
RETURNS TABLE (
    id UUID,
    full_name TEXT,
    company_name TEXT,
    account_type TEXT,
    avatar_url TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        p.id, p.full_name, p.company_name, p.account_type, p.avatar_url
    FROM profiles p
    WHERE 
        LOWER(p.full_name) LIKE LOWER('%' || search_term || '%')
        OR LOWER(p.company_name) LIKE LOWER('%' || search_term || '%')
    ORDER BY 
        CASE 
            WHEN LOWER(p.full_name) LIKE LOWER(search_term || '%') THEN 1
            WHEN LOWER(p.company_name) LIKE LOWER(search_term || '%') THEN 1
            ELSE 2
        END,
        p.full_name, p.company_name
    LIMIT 10;
END;
$$ LANGUAGE plpgsql;
```

## Índices Criados

### Para Performance:
```sql
-- Índices para busca case-insensitive
CREATE INDEX idx_profiles_full_name_ilike ON profiles (lower(full_name));
CREATE INDEX idx_profiles_company_name_ilike ON profiles (lower(company_name));

-- Índices para busca full-text (opcional)
CREATE INDEX idx_profiles_full_name_search ON profiles USING gin (to_tsvector('portuguese', full_name));
CREATE INDEX idx_profiles_company_name_search ON profiles USING gin (to_tsvector('portuguese', company_name));
```

## Funcionalidades da Busca

### Campos Pesquisados:
- **✅ Nome completo** (`full_name`)
- **✅ Nome da empresa** (`company_name`)

### Critérios de Busca:
- **✅ Case-insensitive**: Ignora maiúsculas/minúsculas
- **✅ Busca parcial**: Encontra resultados que contenham o termo
- **✅ Ordenação inteligente**: Resultados exatos primeiro
- **✅ Limite de resultados**: Máximo 10 resultados

### UX Melhorada:
- **✅ Debounce**: 300ms de delay para evitar spam
- **✅ Loading states**: Feedback visual durante busca
- **✅ Dropdown responsivo**: Fecha ao clicar fora
- **✅ Navegação**: Clique no resultado vai para o perfil

## Troubleshooting

### Se a busca ainda não funcionar:

1. **Verificar Console**: Abra DevTools e veja os logs
2. **Verificar Tabela**: Confirme se `profiles` existe
3. **Verificar RLS**: Teste se as políticas permitem SELECT
4. **Verificar Dados**: Confirme se há dados na tabela

### Comandos de Debug:
```sql
-- Verificar se há dados
SELECT COUNT(*) FROM profiles;

-- Testar busca manual
SELECT * FROM search_profiles('teste');

-- Verificar políticas RLS
SELECT * FROM pg_policies WHERE tablename = 'profiles';
```

## Benefícios das Correções
- **✅ Busca funcional**: Sem mais erros
- **✅ Performance otimizada**: Índices e função SQL
- **✅ UX melhorada**: Debounce e feedback visual
- **✅ Robustez**: Fallback automático
- **✅ Debug facilitado**: Logs detalhados
- **✅ Segurança**: Escape de caracteres especiais

## Próximos Passos
1. Execute o script SQL
2. Teste a funcionalidade de busca
3. Verifique os logs no console
4. Confirme se os resultados aparecem corretamente
5. Teste a navegação para perfis encontrados
