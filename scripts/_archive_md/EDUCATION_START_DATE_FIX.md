# Correção da Restauração de Datas na Seção de Formação

## Problema Identificado
As datas não estavam sendo restauradas corretamente ao editar formações porque:
1. **Campo `start_date` faltante**: A tabela `education` não tinha o campo `start_date`
2. **Interface incompleta**: A interface `Education` não incluía o campo `start_date`
3. **Conversão de datas**: Não havia conversão do formato do banco para o formato do input

## Soluções Implementadas

### ✅ **1. Script SQL para Adicionar Campo `start_date`**

#### **Arquivo: `scripts/060_add_start_date_to_education.sql`**
```sql
-- Adiciona a coluna 'start_date' à tabela 'education' se ela não existir
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'education' 
        AND column_name = 'start_date' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.education ADD COLUMN start_date date;
        RAISE NOTICE 'Coluna start_date adicionada à tabela education.';
    END IF;
END $$;

-- Cria um índice na coluna 'start_date' para otimização de busca
CREATE INDEX IF NOT EXISTS education_start_date_idx ON public.education(start_date);

-- Adiciona um comentário à coluna 'start_date' para documentação
COMMENT ON COLUMN public.education.start_date IS 'Data de início do curso.';
```

### ✅ **2. Interface `Education` Atualizada**

#### **Adicionado campo `start_date`:**
```typescript
interface Education {
  id?: string
  institution: string
  course_name: string
  course_level: string
  is_completed: boolean
  start_date?: string | null        // ✅ Adicionado
  completion_date?: string | null
  modality: string
  description?: string
  created_at?: string
  updated_at?: string
}
```

### ✅ **3. Estado do Formulário Atualizado**

#### **Inicialização do formulário:**
```typescript
const [formData, setFormData] = useState<Education>({
  institution: "",
  course_name: "",
  course_level: "",
  is_completed: false,
  start_date: "",                    // ✅ Adicionado
  completion_date: "",
  modality: "",
  description: ""
})
```

### ✅ **4. Conversão de Datas na Edição**

#### **Função `handleOpenModal` atualizada:**
```typescript
const handleOpenModal = (education?: Education) => {
  if (education) {
    setEditingEducation(education)
    // Converter datas do banco (YYYY-MM-DD) para formato do input (YYYY-MM)
    const convertDateForInput = (dateString: string | null) => {
      if (!dateString) return ""
      return dateString.substring(0, 7) // Pega apenas YYYY-MM
    }
    
    setFormData({
      ...education,
      start_date: convertDateForInput(education.start_date || null),        // ✅ Adicionado
      completion_date: convertDateForInput(education.completion_date || null)
    })
  } else {
    // ... reset para nova formação
  }
  setIsModalOpen(true)
}
```

### ✅ **5. Conversão de Datas no Salvamento**

#### **Função `handleSave` atualizada:**
```typescript
const educationData = {
  ...formData,
  user_id: userId,
  start_date: formData.start_date ? formatDate(formData.start_date) : null,  // ✅ Adicionado
  completion_date: formData.is_completed && formData.completion_date ? formatDate(formData.completion_date) : null,
  updated_at: new Date().toISOString()
}
```

### ✅ **6. Campo de Data de Início no Formulário**

#### **Adicionado campo no formulário:**
```tsx
{/* Data de início */}
<div>
  <Label htmlFor="start_date" className="text-gray-300">Data de Início *</Label>
  <Input
    id="start_date"
    type="month"
    value={formData.start_date || ''}
    onChange={(e) => setFormData(prev => ({ ...prev, start_date: e.target.value }))}
    className="mt-1 bg-gray-800 border-gray-700 text-white"
  />
</div>
```

### ✅ **7. Exibição Atualizada**

#### **Mostra data de início e conclusão:**
```tsx
<span className="text-gray-400 text-sm">
  {education.start_date && `Início: ${formatDate(education.start_date)}`}
  {education.start_date && (education.completion_date || education.is_completed) && ' - '}
  {education.is_completed && education.completion_date 
    ? `Conclusão: ${formatDate(education.completion_date)}`
    : education.completion_date 
      ? `Previsão: ${formatDate(education.completion_date)}`
      : education.is_completed ? 'Concluído' : 'Cursando'
}
</span>
```

## 🔧 **Fluxo de Conversão de Datas**

### **Ao Editar:**
1. **Banco**: `"2024-02-01"` (formato YYYY-MM-DD)
2. **Conversão**: `dateString.substring(0, 7)` → `"2024-02"`
3. **Input**: `"2024-02"` (formato YYYY-MM)

### **Ao Salvar:**
1. **Input**: `"2024-02"` (formato YYYY-MM)
2. **Conversão**: `${dateString}-01` → `"2024-02-01"`
3. **Banco**: `"2024-02-01"` (formato YYYY-MM-DD)

## 📋 **Campos Atualizados**

- ✅ **Interface**: Adicionado `start_date?: string | null`
- ✅ **Estado**: Adicionado `start_date: ""` no formulário
- ✅ **Conversão**: `start_date` convertido na edição e salvamento
- ✅ **Formulário**: Campo "Data de Início" adicionado
- ✅ **Exibição**: Mostra data de início e conclusão
- ✅ **Banco**: Campo `start_date` adicionado à tabela

## 🎯 **Benefícios da Correção**

- ✅ **Edição funcional**: Datas são restauradas corretamente
- ✅ **Campo completo**: Data de início e conclusão
- ✅ **Formato correto**: Input recebe formato esperado
- ✅ **Validação mantida**: Campos obrigatórios preservados
- ✅ **Experiência do usuário**: Edição intuitiva e funcional
- ✅ **Exibição clara**: Mostra período completo da formação

## Status: ✅ Corrigido
A edição de formações agora restaura corretamente todos os campos de data no formulário, incluindo data de início e conclusão.
