# Correção do Erro de Data na Experiência

## Problema Identificado
Erro ao salvar experiência quando "Trabalho atual" está marcado:
```
{
    "code": "22007",
    "details": null,
    "hint": null,
    "message": "invalid input syntax for type date: \"\""
}
```

## Causa do Problema
Quando "Trabalho atual" está marcado, o campo `end_date` estava sendo enviado como string vazia `""` em vez de `null`, causando erro de validação no PostgreSQL.

## Solução Implementada

### ✅ **Correção no Componente ExperienceSection**

#### **Antes (Problemático):**
```typescript
const experienceData = {
  ...formData,
  user_id: userId,
  updated_at: new Date().toISOString()
}
```

#### **Depois (Corrigido):**
```typescript
const experienceData = {
  ...formData,
  user_id: userId,
  // Se for trabalho atual ou end_date estiver vazio, enviar null
  end_date: formData.is_current || !formData.end_date ? null : formData.end_date,
  updated_at: new Date().toISOString()
}
```

### 🔧 **Lógica de Correção**

#### **Condições para `end_date = null`:**
1. **Trabalho atual marcado** (`formData.is_current = true`)
2. **Campo end_date vazio** (`!formData.end_date`)

#### **Comportamento:**
- ✅ **Trabalho atual**: `end_date` sempre será `null`
- ✅ **Trabalho finalizado**: `end_date` será a data selecionada
- ✅ **Campo vazio**: `end_date` será `null` (evita erro)

### 📋 **Validação Mantida**
A validação do formulário continua funcionando corretamente:
- **Trabalho atual**: Não exige `end_date`
- **Trabalho finalizado**: Exige `end_date` preenchido

### 🎯 **Resultado**
- ✅ **Erro corrigido**: Não mais erro de sintaxe de data
- ✅ **Funcionalidade mantida**: Validação continua funcionando
- ✅ **Dados consistentes**: `end_date` como `null` para trabalhos atuais

## Status: ✅ Corrigido
O erro de data foi resolvido e a funcionalidade está funcionando corretamente.
