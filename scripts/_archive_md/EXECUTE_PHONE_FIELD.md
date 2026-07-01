# Adicionar Campo de Celular ao Perfil

## Instruções para Executar

### 1. Execute o Script SQL
Execute o script `scripts/055_add_phone_field.sql` no Supabase SQL Editor para adicionar o campo `phone` à tabela `profiles`.

### 2. Funcionalidades Implementadas

✅ **Campo de Celular Adicionado**
- Interface `Profile` atualizada para incluir `phone?: string`
- Campo `phone` adicionado ao `formData` 
- Função `handleSave` atualizada para salvar o telefone
- Input de celular adicionado ao formulário de configurações

### 3. Localização do Campo
O campo de celular foi adicionado na página `/settings/profile` após o campo de localização.

### 4. Características do Campo
- **Tipo**: `tel` (para melhor experiência em dispositivos móveis)
- **Placeholder**: `(51) 99999-9999`
- **Máscara**: Aplicada automaticamente no formato `(XX) XXXXX-XXXX`
- **Validação**: Aceita apenas números, formatação automática
- **Limite**: 15 caracteres (incluindo formatação)
- **Estilo**: Consistente com os outros campos do formulário

### 5. Como Usar
1. Acesse `/settings/profile`
2. Preencha o campo "Celular" com seu número
3. Clique em "Salvar alterações"
4. O número será salvo no banco de dados

### 6. Banco de Dados
- Coluna `phone` adicionada à tabela `profiles`
- Índice criado para otimizar buscas por telefone
- Comentário adicionado à coluna para documentação

## Funcionalidades Implementadas

### ✅ **Máscara de Telefone**
- Formatação automática no formato `(XX) XXXXX-XXXX`
- Remove caracteres não numéricos automaticamente
- Aplicada em tempo real durante a digitação
- Limite de 15 caracteres (incluindo formatação)

### ✅ **Experiência do Usuário**
- Placeholder atualizado para `(51) 99999-9999`
- Input otimizado para dispositivos móveis (tipo `tel`)
- Formatação visual consistente com o design do sistema

## ✅ **Modal de Informações de Contato Atualizada**

### **Novas Funcionalidades na Modal:**
- **Campo de Celular**: Exibido quando o usuário tem telefone cadastrado
- **Botão de Copiar**: Copia o número de telefone para a área de transferência
- **Botão WhatsApp**: Abre o WhatsApp Web/App com o número formatado
- **Formatação Automática**: Remove caracteres não numéricos para o link do WhatsApp

### **Como Funciona:**
1. **Exibição Condicional**: O campo só aparece se o usuário tiver telefone cadastrado
2. **Cópia de Telefone**: Botão com ícone de cópia para copiar o número
3. **Link WhatsApp**: Botão verde que abre `https://wa.me/55{numero}` 
4. **Formatação Inteligente**: Remove formatação da máscara para o link do WhatsApp

## Próximos Passos (Opcionais)
- Adicionar validação de DDD válido
- Implementar busca por telefone
- Adicionar campo de telefone em outros perfis (empresas)
