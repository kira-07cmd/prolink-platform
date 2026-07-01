# Fix: Erro ao Criar Vaga com Nível 'Estudante'

## 🐛 Erro

```
"code": "23514",
"message": "new row for relation \"jobs\" violates check constraint \"jobs_experience_level_check\""
```

## 🔍 Causa

A constraint `jobs_experience_level_check` no banco de dados não inclui o valor 'Estudante' nas opções permitidas.

## ✅ Solução

Execute o script SQL abaixo no **Supabase Dashboard > SQL Editor**:

### Script: `scripts/038_add_student_experience_level.sql`

Este script irá:
1. Verificar a constraint atual
2. Remover a constraint antiga
3. Adicionar nova constraint com 'Estudante' e 'student'
4. Testar automaticamente se funciona
5. Exibir confirmação de sucesso

## 📋 Passo a Passo

### 1. Acessar Supabase Dashboard
- Entre no seu projeto Supabase
- Vá para **SQL Editor**

### 2. Executar o Script
```sql
-- Copie e cole este comando:

-- Remover constraint antiga
ALTER TABLE public.jobs DROP CONSTRAINT IF EXISTS jobs_experience_level_check;

-- Adicionar nova constraint com 'Estudante'
ALTER TABLE public.jobs ADD CONSTRAINT jobs_experience_level_check 
CHECK (experience_level IN (
  'Estudante', 'Júnior', 'Pleno', 'Sênior', 'Pleno/Sênior',
  'student', 'entry', 'mid', 'senior', 'lead'
));
```

### 3. Clicar em **Run**

### 4. Verificar Sucesso
Você deve ver uma mensagem confirmando que a constraint foi criada.

## 🧪 Testar

Após executar o script:

1. **Criar Nova Vaga**
   - Faça login como empresa
   - Abra o modal de criação de vagas
   - Selecione nível "Estudante"
   - Preencha os demais campos
   - Salve

2. **Verificar no Console**
   - Abra F12 (DevTools)
   - Veja se não há erros
   - Confirme que vaga foi criada

3. **Verificar na Listagem**
   - Veja se a vaga aparece
   - Verifique se mostra "Estudante" corretamente

## 📊 Valores Aceitos Após o Fix

### Português (PT-BR):
- ✅ Estudante
- ✅ Júnior
- ✅ Pleno
- ✅ Sênior
- ✅ Pleno/Sênior

### Inglês (EN):
- ✅ student
- ✅ entry
- ✅ mid
- ✅ senior
- ✅ lead

## 💡 Nota Importante

O código já está preparado para usar 'Estudante'. Você só precisa executar o script SQL uma vez para atualizar o banco de dados.

## 🔄 Mapeamento Automático

O sistema automaticamente converte:
- `'Estudante'` (frontend) → `'student'` (banco) se necessário
- `'student'` (banco) → `'Estudante'` (exibição)

## ✨ Após Executar o Script

Você poderá:
1. ✅ Criar vagas para estudantes
2. ✅ Filtrar vagas por "Estudante"
3. ✅ Ver "Estudante" nos cards de vagas
4. ✅ Tudo funcionará sem erros

Execute o script SQL e o problema estará resolvido! 🎓🚀

