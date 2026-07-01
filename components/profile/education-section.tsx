"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Edit, Save, X, Plus, Trash2, Calendar, GraduationCap, Building, BookOpen, Award } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface EducationSectionProps {
  userId: string
  isOwnProfile: boolean
}

interface Education {
  id?: string
  institution: string
  course_name: string
  course_level: string
  is_completed: boolean
  start_date?: string | null
  completion_date?: string | null
  modality: string
  description?: string
  created_at?: string
  updated_at?: string
}

export function EducationSection({ userId, isOwnProfile }: EducationSectionProps) {
  const [educations, setEducations] = useState<Education[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingEducation, setEditingEducation] = useState<Education | null>(null)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [educationToDelete, setEducationToDelete] = useState<Education | null>(null)
  
  const [formData, setFormData] = useState<Education>({
    institution: "",
    course_name: "",
    course_level: "",
    is_completed: false,
    start_date: "",
    completion_date: "",
    modality: "",
    description: ""
  })

  const supabase = createClient()
  const { toast } = useToast()

  // Opções para nível do curso
  const courseLevels = [
    "Ensino Fundamental",
    "Ensino Médio",
    "Técnico",
    "Tecnólogo",
    "Bacharelado",
    "Licenciatura",
    "Especialização",
    "MBA",
    "Mestrado",
    "Doutorado",
    "Pós-Doutorado"
  ]

  // Opções para modalidade
  const modalities = [
    "Presencial",
    "EAD (Ensino a Distância)",
    "Híbrido",
    "Online"
  ]

  useEffect(() => {
    const fetchEducations = async () => {
      try {
        const { data, error } = await supabase
          .from('education')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })

        if (error) {
          // Se for erro de permissão ou não encontrado, apenas usar array vazio
          if (error.code === 'PGRST301' || error.code === '42501' || error.code === 'PGRST116') {
            setEducations([])
          } else {
            throw error
          }
        } else {
          setEducations(data || [])
        }
      } catch (error) {
        console.error('Erro ao buscar formações:', error)
        // Não mostrar erro ao usuário, apenas usar array vazio
        setEducations([])
      } finally {
        setLoading(false)
      }
    }

    fetchEducations()
  }, [userId])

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
        start_date: convertDateForInput(education.start_date || null),
        completion_date: convertDateForInput(education.completion_date || null)
      })
    } else {
      setEditingEducation(null)
      setFormData({
        institution: "",
        course_name: "",
        course_level: "",
        is_completed: false,
        start_date: "",
        completion_date: "",
        modality: "",
        description: ""
      })
    }
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingEducation(null)
    setFormData({
      institution: "",
      course_name: "",
      course_level: "",
      is_completed: false,
      start_date: "",
      completion_date: "",
      modality: "",
      description: ""
    })
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      // Converter formato YYYY-MM para YYYY-MM-01 (primeiro dia do mês)
      const formatDate = (dateString: string) => {
        if (!dateString) return null
        return `${dateString}-01`
      }

      const educationData = {
        ...formData,
        user_id: userId,
        start_date: formData.start_date ? formatDate(formData.start_date) : null,
        // Salvar completion_date se preenchido (pode ser data de conclusão ou previsão)
        completion_date: formData.completion_date ? formatDate(formData.completion_date) : null,
        updated_at: new Date().toISOString()
      }

      if (editingEducation?.id) {
        // Atualizar formação existente
        const { error } = await supabase
          .from('education')
          .update(educationData)
          .eq('id', editingEducation.id)

        if (error) throw error

        // Atualizar estado local
        setEducations(prev => prev.map(edu => 
          edu.id === editingEducation.id ? { ...edu, ...educationData } : edu
        ))
      } else {
        // Criar nova formação
        const { data, error } = await supabase
          .from('education')
          .insert([educationData])
          .select()
          .single()

        if (error) throw error

        // Adicionar ao estado local
        setEducations(prev => [data, ...prev])
      }

      toast({
        title: "Formação salva!",
        description: "Sua formação foi salva com sucesso.",
        className: "bg-green-600 border-green-500 text-white",
      })

      handleCloseModal()
    } catch (error) {
      console.error('Erro ao salvar formação:', error)
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar a formação. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteClick = (education: Education) => {
    setEducationToDelete(education)
    setDeleteModalOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!educationToDelete?.id) return

    try {
      const { error } = await supabase
        .from('education')
        .delete()
        .eq('id', educationToDelete.id)

      if (error) throw error

      setEducations(prev => prev.filter(edu => edu.id !== educationToDelete.id))

      toast({
        title: "Formação removida!",
        description: "A formação foi removida com sucesso.",
        className: "bg-green-600 border-green-500 text-white",
      })

      setDeleteModalOpen(false)
      setEducationToDelete(null)
    } catch (error) {
      console.error('Erro ao remover formação:', error)
      toast({
        title: "Erro ao remover",
        description: "Não foi possível remover a formação. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  const handleCancelDelete = () => {
    setDeleteModalOpen(false)
    setEducationToDelete(null)
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return ''
    return new Date(dateString).toLocaleDateString('pt-BR', {
      month: 'long',
      year: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="bg-gray-800 rounded-lg p-6 animate-pulse">
            <div className="h-4 bg-gray-700 rounded w-1/4 mb-2"></div>
            <div className="h-3 bg-gray-700 rounded w-1/2 mb-4"></div>
            <div className="h-3 bg-gray-700 rounded w-3/4"></div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header com botão adicionar */}
      <div className="flex items-center justify-between">
        <h2 className="text-white text-xl font-semibold">Formações</h2>
        {isOwnProfile && (
          <Button
            onClick={() => handleOpenModal()}
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Adicionar Formação
          </Button>
        )}
      </div>

      {/* Lista de formações */}
      {educations.length === 0 ? (
        <div className="bg-gray-800 rounded-lg p-8 text-center">
          <GraduationCap className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-400 text-lg">Nenhuma formação cadastrada</p>
          {isOwnProfile && (
            <p className="text-gray-500 text-sm mt-2">Adicione sua primeira formação acadêmica</p>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {educations.map((education) => (
            <div key={education.id} className="bg-gray-800 rounded-lg p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <GraduationCap className="w-5 h-5 text-purple-400" />
                    <h3 className="text-white text-lg font-semibold">{education.institution}</h3>
                  </div>
                  
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpen className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-300">{education.course_name}</span>
                  </div>

                  <div className="flex items-center gap-2 mb-2">
                    <Award className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-300">{education.course_level}</span>
                  </div>

                  <div className="flex items-center gap-2 mb-3">
                    <Calendar className="w-4 h-4 text-gray-400" />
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
                  </div>

                  <div className="flex items-center gap-2 mb-3">
                    <Building className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-400 text-sm">{education.modality}</span>
                  </div>

                  {education.description && (
                    <p className="text-gray-300 text-sm mb-3">{education.description}</p>
                  )}
                </div>

                {isOwnProfile && (
                  <div className="flex gap-2 ml-4">
                    <Button
                      onClick={() => handleOpenModal(education)}
                      variant="outline"
                      size="sm"
                      className="border-gray-600 text-gray-300 hover:bg-gray-700"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      onClick={() => handleDeleteClick(education)}
                      variant="outline"
                      size="sm"
                      className="border-red-600 text-red-300 hover:bg-red-600/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal de edição/criação */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[600px] bg-gray-900 border-gray-800 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white">
              {editingEducation ? 'Editar Formação' : 'Nova Formação'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Nome da instituição */}
            <div>
              <Label htmlFor="institution" className="text-gray-300">Nome da Instituição *</Label>
              <Input
                id="institution"
                value={formData.institution}
                onChange={(e) => setFormData(prev => ({ ...prev, institution: e.target.value }))}
                className="mt-1 bg-gray-800 border-gray-700 text-white placeholder-gray-400"
                placeholder="Ex: Universidade Federal do Rio de Janeiro"
              />
            </div>

            {/* Nome do curso */}
            <div>
              <Label htmlFor="course_name" className="text-gray-300">Nome do Curso *</Label>
              <Input
                id="course_name"
                value={formData.course_name}
                onChange={(e) => setFormData(prev => ({ ...prev, course_name: e.target.value }))}
                className="mt-1 bg-gray-800 border-gray-700 text-white placeholder-gray-400"
                placeholder="Ex: Ciência da Computação"
              />
            </div>

            {/* Nível do curso */}
            <div>
              <Label htmlFor="course_level" className="text-gray-300">Nível do Curso *</Label>
              <Select
                value={formData.course_level}
                onValueChange={(value) => setFormData(prev => ({ ...prev, course_level: value }))}
              >
                <SelectTrigger className="mt-1 bg-gray-800 border-gray-700 text-white">
                  <SelectValue placeholder="Selecione o nível do curso" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  {courseLevels.map((level) => (
                    <SelectItem key={level} value={level} className="text-white hover:bg-gray-700">
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Modalidade */}
            <div>
              <Label htmlFor="modality" className="text-gray-300">Modalidade *</Label>
              <Select
                value={formData.modality}
                onValueChange={(value) => setFormData(prev => ({ ...prev, modality: value }))}
              >
                <SelectTrigger className="mt-1 bg-gray-800 border-gray-700 text-white">
                  <SelectValue placeholder="Selecione a modalidade" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  {modalities.map((modality) => (
                    <SelectItem key={modality} value={modality} className="text-white hover:bg-gray-700">
                      {modality}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Status do curso */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_completed"
                checked={formData.is_completed}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  is_completed: e.target.checked
                }))}
                className="w-4 h-4 text-purple-600 bg-gray-800 border-gray-600 rounded focus:ring-purple-500"
              />
              <Label htmlFor="is_completed" className="text-gray-300">
                Curso concluído
              </Label>
            </div>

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

            {/* Data de conclusão/previsão */}
            <div>
              <Label htmlFor="completion_date" className="text-gray-300">
                {formData.is_completed ? 'Data de Conclusão' : 'Previsão de Conclusão'} {!formData.is_completed && '*'}
              </Label>
              <Input
                id="completion_date"
                type="month"
                value={formData.completion_date || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, completion_date: e.target.value }))}
                className="mt-1 bg-gray-800 border-gray-700 text-white"
              />
            </div>

            {/* Descrição */}
            <div>
              <Label htmlFor="description" className="text-gray-300">Descrição</Label>
              <Textarea
                id="description"
                value={formData.description || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="mt-1 bg-gray-800 border-gray-700 text-white placeholder-gray-400 min-h-[100px]"
                placeholder="Descreva atividades relevantes, projetos, conquistas..."
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              onClick={handleCloseModal}
              variant="outline"
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || !formData.institution || !formData.course_name || !formData.course_level || !formData.modality || (!formData.is_completed && !formData.completion_date)}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Salvar
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de confirmação de exclusão */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="sm:max-w-[400px] bg-gray-900 border-gray-800">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-red-400" />
              Confirmar Exclusão
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <p className="text-gray-300">
              Tem certeza que deseja remover esta formação?
            </p>
            {educationToDelete && (
              <div className="bg-gray-800 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <GraduationCap className="w-4 h-4 text-purple-400" />
                  <span className="text-white font-medium">{educationToDelete.institution}</span>
                </div>
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-300">{educationToDelete.course_name}</span>
                </div>
              </div>
            )}
            <p className="text-gray-400 text-sm">
              Esta ação não pode ser desfeita.
            </p>
          </div>

          <DialogFooter className="flex gap-3">
            <Button
              onClick={handleCancelDelete}
              variant="outline"
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleConfirmDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
