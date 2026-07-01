"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { X, Plus } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useJobs } from "@/hooks/use-jobs"
import { SkillsSelector } from "./skills-selector"
import { Skill } from "@/hooks/use-skills"

interface CreateJobModalProps {
  profile: any
  onJobCreated: () => void
}

export function CreateJobModal({ profile, onJobCreated }: CreateJobModalProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedSkills, setSelectedSkills] = useState<Skill[]>([])
  const { toast } = useToast()
  const { createJob } = useJobs(profile?.id)

  const parseListFromTextarea = (value: string): string[] => {
    return value
      .split(/[\n,]/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
  }

  // Calcular data padrão (1 mês à frente)
  const getDefaultExpirationDate = () => {
    const date = new Date()
    date.setMonth(date.getMonth() + 1)
    return date.toISOString().split('T')[0] // Formato YYYY-MM-DD
  }

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    contractType: "",
    experience: "",
    modality: "",
    jobType: "",
    salaryMin: "",
    salaryMax: "",
    requirements: "",
    benefits: "",
    expiresAt: getDefaultExpirationDate()
  })

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  // Formatar data para exibição em pt-BR
  const formatDateToPtBR = (dateString: string) => {
    if (!dateString) return ''
    const date = new Date(dateString + 'T00:00:00') // Adicionar hora para evitar problemas de timezone
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  // Converter data de YYYY-MM-DD para DD/MM/YYYY
  const formatDateToDisplay = (dateString: string) => {
    if (!dateString) return ''
    const [year, month, day] = dateString.split('-')
    return `${day}/${month}/${year}`
  }

  // Converter data de DD/MM/YYYY para YYYY-MM-DD
  const formatDateToISO = (dateString: string) => {
    if (!dateString) return ''
    const cleaned = dateString.replace(/\D/g, '')
    if (cleaned.length !== 8) return ''
    const day = cleaned.substring(0, 2)
    const month = cleaned.substring(2, 4)
    const year = cleaned.substring(4, 8)
    return `${year}-${month}-${day}`
  }

  // Aplicar máscara de data DD/MM/YYYY
  const handleDateInput = (value: string) => {
    const cleaned = value.replace(/\D/g, '')
    let formatted = cleaned
    
    if (cleaned.length >= 2) {
      formatted = cleaned.substring(0, 2)
      if (cleaned.length >= 4) {
        formatted += '/' + cleaned.substring(2, 4)
        if (cleaned.length >= 8) {
          formatted += '/' + cleaned.substring(4, 8)
        } else if (cleaned.length > 4) {
          formatted += '/' + cleaned.substring(4)
        }
      } else if (cleaned.length > 2) {
        formatted += '/' + cleaned.substring(2)
      }
    }
    
    return formatted
  }

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    const formatted = handleDateInput(value)
    
    // Atualizar o display
    e.target.value = formatted
    
    // Se a data estiver completa, converter para ISO e salvar
    if (formatted.length === 10) {
      const isoDate = formatDateToISO(formatted)
      handleInputChange('expiresAt', isoDate)
    }
  }


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validar todos os campos obrigatórios
    const requiredFields = [
      { field: 'title', label: 'Título' },
      { field: 'description', label: 'Descrição' },
      { field: 'location', label: 'Localização' },
      { field: 'contractType', label: 'Tipo de Contrato' },
      { field: 'experience', label: 'Nível de Experiência' },
      { field: 'modality', label: 'Modalidade' },
      { field: 'jobType', label: 'Tipo de Vaga' },
      { field: 'requirements', label: 'Requisitos' },
      { field: 'benefits', label: 'Benefícios' }
    ]

    const missingFields = requiredFields.filter(({ field }) => !formData[field as keyof typeof formData]?.trim())
    
    if (missingFields.length > 0) {
      const fieldsList = missingFields.map(f => f.label).join(', ')
      toast({
        title: "Campos obrigatórios",
        description: `Preencha os seguintes campos: ${fieldsList}`,
        variant: "destructive"
      })
      return
    }

    // Validar valores permitidos para experience_level (evita violação da constraint)
    const allowedExperienceLevels = new Set(['Estudante', 'Júnior', 'Pleno', 'Sênior', 'Pleno/Sênior'])
    const normalizedExperience = formData.experience.trim()
    if (!allowedExperienceLevels.has(normalizedExperience)) {
      toast({
        title: "Nível inválido",
        description: "Selecione um nível de experiência válido",
        variant: "destructive"
      })
      return
    }

    // Validar faixa salarial
    if (!formData.salaryMin.trim() || !formData.salaryMax.trim()) {
      toast({
        title: "Erro",
        description: "Faixa salarial é obrigatória",
        variant: "destructive"
      })
      return
    }

    // Validar pelo menos uma habilidade
    if (selectedSkills.length === 0) {
      toast({
        title: "Erro",
        description: "Selecione pelo menos uma habilidade",
        variant: "destructive"
      })
      return
    }

    // Validar data de expiração
    if (!formData.expiresAt) {
      toast({
        title: "Erro",
        description: "Selecione a data de expiração da vaga",
        variant: "destructive"
      })
      return
    }

    // Validar se a data está dentro do intervalo permitido (3 dias a 3 meses)
    const expirationDate = new Date(formData.expiresAt)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const minDate = new Date(today)
    minDate.setDate(minDate.getDate() + 3) // 3 dias à frente
    
    const maxDate = new Date(today)
    maxDate.setMonth(maxDate.getMonth() + 3) // 3 meses à frente
    
    if (expirationDate < minDate) {
      toast({
        title: "Erro",
        description: "A data de expiração deve ser no mínimo 3 dias a partir de hoje",
        variant: "destructive"
      })
      return
    }
    
    if (expirationDate > maxDate) {
      toast({
        title: "Erro",
        description: "A data de expiração não pode ser superior a 3 meses a partir de hoje",
        variant: "destructive"
      })
      return
    }

    setLoading(true)

    try {

      const experienceMapEn: Record<string, string> = {
        'Estudante': 'student',
        'Júnior': 'entry',
        'Pleno': 'mid',
        'Sênior': 'senior',
        'Pleno/Sênior': 'lead'
      }

      const jobData: any = {
        title: formData.title,
        description: formData.description,
        location: formData.location,
        contract_type: formData.contractType,
        modality: formData.modality,
        job_type: formData.jobType,
        salary_min: formData.salaryMin ? parseInt(formData.salaryMin) : null,
        salary_max: formData.salaryMax ? parseInt(formData.salaryMax) : null,
        requirements: parseListFromTextarea(formData.requirements),
        benefits: parseListFromTextarea(formData.benefits),
        skills: selectedSkills.map(skill => skill.name),
        company_name: profile.company_name,
        is_active: true,
        experience_level: normalizedExperience,
        expires_at: formData.expiresAt ? new Date(formData.expiresAt).toISOString() : null
      }

      // Tentar criar com o nível de experiência original
      try {
        await createJob(jobData)
      } catch (error: any) {
        // Se falhar, tentar com o mapeamento em inglês
        if (error?.code === '23514' && String(error.message || '').includes('jobs_experience_level_check')) {
          const mapped = experienceMapEn[normalizedExperience]
          if (mapped) {
            await createJob({
              ...jobData,
              experience_level: mapped
            })
          } else {
            throw error
          }
        } else {
          throw error
        }
      }

      // Reset form
      setFormData({
        title: "",
        description: "",
        location: "",
        contractType: "",
        experience: "",
        modality: "",
        jobType: "",
        salaryMin: "",
        salaryMax: "",
        requirements: "",
        benefits: "",
        expiresAt: getDefaultExpirationDate()
      })
      setSelectedSkills([])
      setOpen(false)
      onJobCreated()

    } catch (error) {
      console.error('Erro ao criar vaga:', error)
      toast({
        title: "Erro",
        description: "Ocorreu um erro inesperado. Tente novamente.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-purple-600 hover:bg-purple-700 text-white">
          <Plus className="w-4 h-4 mr-2" />
          Criar Nova Vaga
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-gray-900 border-gray-800">
        <DialogHeader>
          <DialogTitle className="text-white">Criar Nova Vaga</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Título da Vaga */}
          <div>
            <Label htmlFor="title" className="text-white pb-2 block">Título da Vaga *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              placeholder="Ex: Desenvolvedor Frontend React"
              className="bg-gray-800 border-gray-700 text-white"
              required
            />
          </div>

          {/* Descrição */}
          <div>
            <Label htmlFor="description" className="text-white pb-2 block">Descrição *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Descreva a vaga, responsabilidades e o que a empresa oferece..."
              className="bg-gray-800 border-gray-700 text-white min-h-[100px]"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Localização */}
            <div>
              <Label htmlFor="location" className="text-white pb-2 block">Localização *</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                placeholder="Ex: São Paulo, SP ou Remoto"
                className="bg-gray-800 border-gray-700 text-white"
                required
              />
            </div>

            {/* Tipo de Contrato */}
            <div>
              <Label className="text-white pb-2 block">Tipo de Contrato *</Label>
              <Select value={formData.contractType} onValueChange={(value) => handleInputChange('contractType', value)} required>
                <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  <SelectItem value="CLT">CLT</SelectItem>
                  <SelectItem value="PJ">PJ</SelectItem>
                  <SelectItem value="Estágio">Estágio</SelectItem>
                  <SelectItem value="Freelance">Freelance</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Nível de Experiência */}
            <div>
              <Label className="text-white pb-2 block">Nível de Experiência *</Label>
              <Select value={formData.experience} onValueChange={(value) => handleInputChange('experience', value)} required>
                <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                  <SelectValue placeholder="Selecione o nível" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  <SelectItem value="Estudante">Estudante</SelectItem>
                  <SelectItem value="Júnior">Júnior</SelectItem>
                  <SelectItem value="Pleno">Pleno</SelectItem>
                  <SelectItem value="Sênior">Sênior</SelectItem>
                  <SelectItem value="Pleno/Sênior">Pleno/Sênior</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Modalidade */}
            <div>
              <Label className="text-white pb-2 block">Modalidade *</Label>
              <Select value={formData.modality} onValueChange={(value) => handleInputChange('modality', value)} required>
                <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                  <SelectValue placeholder="Selecione a modalidade" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  <SelectItem value="Presencial">Presencial</SelectItem>
                  <SelectItem value="Remoto">Remoto</SelectItem>
                  <SelectItem value="Híbrido">Híbrido</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Faixa Salarial */}
          <div>
            <Label className="text-white pb-2 block">Faixa Salarial (R$) *</Label>
            <div className="grid grid-cols-2 gap-2">
              <Input
                value={formData.salaryMin}
                onChange={(e) => handleInputChange('salaryMin', e.target.value)}
                placeholder="Salário mínimo"
                type="number"
                className="bg-gray-800 border-gray-700 text-white"
                required
              />
              <Input
                value={formData.salaryMax}
                onChange={(e) => handleInputChange('salaryMax', e.target.value)}
                placeholder="Salário máximo"
                type="number"
                className="bg-gray-800 border-gray-700 text-white"
                required
              />
            </div>
          </div>

          {/* Tipo de Vaga */}
          <div>
            <Label className="text-white pb-2 block">Tipo de Vaga *</Label>
            <Select value={formData.jobType} onValueChange={(value) => handleInputChange('jobType', value)} required>
              <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                <SelectValue placeholder="Selecione o tipo de vaga" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700">
                <SelectItem value="full_time">Tempo integral</SelectItem>
                <SelectItem value="part_time">Meio período</SelectItem>
                <SelectItem value="contract">Contrato</SelectItem>
                <SelectItem value="internship">Estágio</SelectItem>
                <SelectItem value="freelance">Freelance</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Habilidades */}
          <div>
            <Label className="text-white pb-2 block">Habilidades Necessárias *</Label>
            <SkillsSelector
              selectedSkills={selectedSkills}
              onSkillsChange={setSelectedSkills}
              maxSkills={10}
            />
          </div>

          {/* Requisitos */}
          <div>
            <Label htmlFor="requirements" className="text-white pb-2 block">Requisitos *</Label>
            <Textarea
              id="requirements"
              value={formData.requirements}
              onChange={(e) => handleInputChange('requirements', e.target.value)}
              placeholder="Liste os requisitos técnicos e comportamentais..."
              className="bg-gray-800 border-gray-700 text-white min-h-[80px]"
              required
            />
          </div>

          {/* Benefícios */}
          <div>
            <Label htmlFor="benefits" className="text-white pb-2 block">Benefícios *</Label>
            <Textarea
              id="benefits"
              value={formData.benefits}
              onChange={(e) => handleInputChange('benefits', e.target.value)}
              placeholder="Liste os benefícios oferecidos pela empresa..."
              className="bg-gray-800 border-gray-700 text-white min-h-[80px]"
              required
            />
          </div>

          {/* Data de Expiração */}
          <div>
            <Label htmlFor="expiresAt" className="text-white pb-2 block">Escolha a data de expiração da vaga *</Label>
            <Input
              id="expiresAt"
              type="text"
              defaultValue={formatDateToDisplay(formData.expiresAt)}
              onChange={handleDateChange}
              placeholder="DD/MM/AAAA"
              maxLength={10}
              className="bg-gray-800 border-gray-700 text-white"
              required
            />
            <p className="text-sm text-gray-400 mt-1">
              {formData.expiresAt && (
                <span className="font-medium text-purple-400">
                  Data selecionada: {formatDateToPtBR(formData.expiresAt)}
                </span>
              )}
              {formData.expiresAt && ' • '}
              A vaga será automaticamente desativada na data escolhida (mínimo 3 dias, máximo 3 meses)
            </p>
          </div>

          {/* Botões */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1 border-gray-600 text-gray-300"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
            >
              {loading ? "Criando..." : "Criar Vaga"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
