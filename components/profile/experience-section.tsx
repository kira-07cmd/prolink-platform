"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Edit, Save, X, Plus, Trash2, Calendar, Building, Briefcase, MapPin } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface ExperienceSectionProps {
  userId: string
  isOwnProfile: boolean
}

interface Experience {
  id?: string
  company_name: string
  position: string
  industry: string
  start_date: string | null
  end_date?: string | null
  is_current: boolean
  summary: string
  skills: string[]
  location?: string
}

export function ExperienceSection({ userId, isOwnProfile }: ExperienceSectionProps) {
  const [experiences, setExperiences] = useState<Experience[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingExperience, setEditingExperience] = useState<Experience | null>(null)
  const [newSkill, setNewSkill] = useState("")
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [experienceToDelete, setExperienceToDelete] = useState<Experience | null>(null)
  
  const [formData, setFormData] = useState<Experience>({
    company_name: "",
    position: "",
    industry: "",
    start_date: "",
    end_date: "",
    is_current: false,
    summary: "",
    skills: [],
    location: ""
  })

  const supabase = createClient()
  const { toast } = useToast()

  useEffect(() => {
    const fetchExperiences = async () => {
      try {
        const { data, error } = await supabase
          .from('experiences')
          .select('*')
          .eq('user_id', userId)
          .order('start_date', { ascending: false })

        if (error) {
          // Se for erro de permissão ou não encontrado, apenas usar array vazio
          if (error.code === 'PGRST301' || error.code === '42501' || error.code === 'PGRST116') {
            setExperiences([])
          } else {
            throw error
          }
        } else {
          setExperiences(data || [])
        }
      } catch (error) {
        console.error('Erro ao buscar experiências:', error)
        // Não mostrar erro ao usuário, apenas usar array vazio
        setExperiences([])
      } finally {
        setLoading(false)
      }
    }

    fetchExperiences()
  }, [userId])

  const handleOpenModal = (experience?: Experience) => {
    if (experience) {
      setEditingExperience(experience)
      // Converter datas do banco (YYYY-MM-DD) para formato do input (YYYY-MM)
      const convertDateForInput = (dateString: string | null) => {
        if (!dateString) return ""
        return dateString.substring(0, 7) // Pega apenas YYYY-MM
      }
      
      setFormData({
        ...experience,
        start_date: convertDateForInput(experience.start_date),
        end_date: convertDateForInput(experience.end_date || null)
      })
    } else {
      setEditingExperience(null)
      setFormData({
        company_name: "",
        position: "",
        industry: "",
        start_date: "",
        end_date: "",
        is_current: false,
        summary: "",
        skills: [],
        location: ""
      })
    }
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingExperience(null)
    setFormData({
      company_name: "",
      position: "",
      industry: "",
      start_date: "",
      end_date: "",
      is_current: false,
      summary: "",
      skills: [],
      location: ""
    })
    setNewSkill("")
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      // Converter formato YYYY-MM para YYYY-MM-01 (primeiro dia do mês)
      const formatDate = (dateString: string) => {
        if (!dateString) return null
        return `${dateString}-01`
      }

      const experienceData = {
        ...formData,
        user_id: userId,
        // Converter start_date para formato completo
        start_date: formData.start_date ? formatDate(formData.start_date) : null,
        // Se for trabalho atual ou end_date estiver vazio, enviar null
        end_date: formData.is_current || !formData.end_date ? null : formatDate(formData.end_date),
        updated_at: new Date().toISOString()
      }

      if (editingExperience?.id) {
        // Atualizar experiência existente
        const { error } = await supabase
          .from('experiences')
          .update(experienceData)
          .eq('id', editingExperience.id)

        if (error) throw error

        // Atualizar estado local
        setExperiences(prev => prev.map(exp => 
          exp.id === editingExperience.id ? { ...exp, ...experienceData } : exp
        ))
      } else {
        // Criar nova experiência
        const { data, error } = await supabase
          .from('experiences')
          .insert([experienceData])
          .select()
          .single()

        if (error) throw error

        // Adicionar ao estado local
        setExperiences(prev => [data, ...prev])
      }

      toast({
        title: "Experiência salva!",
        description: "Sua experiência foi salva com sucesso.",
        className: "bg-green-600 border-green-500 text-white",
      })

      handleCloseModal()
    } catch (error) {
      console.error('Erro ao salvar experiência:', error)
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar a experiência. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteClick = (experience: Experience) => {
    setExperienceToDelete(experience)
    setDeleteModalOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!experienceToDelete?.id) return

    try {
      const { error } = await supabase
        .from('experiences')
        .delete()
        .eq('id', experienceToDelete.id)

      if (error) throw error

      setExperiences(prev => prev.filter(exp => exp.id !== experienceToDelete.id))

      toast({
        title: "Experiência removida!",
        description: "A experiência foi removida com sucesso.",
        className: "bg-green-600 border-green-500 text-white",
      })

      setDeleteModalOpen(false)
      setExperienceToDelete(null)
    } catch (error) {
      console.error('Erro ao remover experiência:', error)
      toast({
        title: "Erro ao remover",
        description: "Não foi possível remover a experiência. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  const handleCancelDelete = () => {
    setDeleteModalOpen(false)
    setExperienceToDelete(null)
  }

  const addSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()]
      }))
      setNewSkill("")
    }
  }

  const removeSkill = (skillToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill !== skillToRemove)
    }))
  }

  const formatDate = (dateString: string) => {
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
        <h2 className="text-white text-xl font-semibold">Experiências</h2>
          {isOwnProfile && (
            <Button 
            onClick={() => handleOpenModal()}
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Adicionar Experiência
            </Button>
        )}
      </div>

      {/* Lista de experiências */}
      {experiences.length === 0 ? (
        <div className="bg-gray-800 rounded-lg p-8 text-center">
          <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-400 text-lg">Nenhuma experiência cadastrada</p>
          {isOwnProfile && (
            <p className="text-gray-500 text-sm mt-2">Adicione sua primeira experiência profissional</p>
          )}
            </div>
          ) : (
            <div className="space-y-4">
              {experiences.map((experience) => (
            <div key={experience.id} className="bg-gray-800 rounded-lg p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Building className="w-5 h-5 text-purple-400" />
                    <h3 className="text-white text-lg font-semibold">{experience.company_name}</h3>
                  </div>
                  
                  <div className="flex items-center gap-2 mb-2">
                    <Briefcase className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-300">{experience.position}</span>
                  </div>

                  <div className="flex items-center gap-2 mb-3">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-400 text-sm">
                      {formatDate(experience.start_date || '')} - {
                        experience.is_current ? 'Atual' : formatDate(experience.end_date || '')
                      }
                    </span>
                        </div>

                        {experience.location && (
                    <div className="flex items-center gap-2 mb-3">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-400 text-sm">{experience.location}</span>
                    </div>
                  )}

                  <p className="text-gray-300 text-sm mb-3">{experience.summary}</p>

                  {experience.skills && experience.skills.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {experience.skills.map((skill, index) => (
                        <Badge
                          key={index}
                          variant="secondary"
                          className="bg-purple-600/20 text-purple-300 border-purple-500/30"
                        >
                          {skill}
                        </Badge>
                      ))}
                          </div>
                      )}
                    </div>
                    
                    {isOwnProfile && (
                      <div className="flex gap-2 ml-4">
                        <Button
                      onClick={() => handleOpenModal(experience)}
                      variant="outline"
                          size="sm"
                      className="border-gray-600 text-gray-300 hover:bg-gray-700"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                      onClick={() => handleDeleteClick(experience)}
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
              {editingExperience ? 'Editar Experiência' : 'Nova Experiência'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Nome da empresa */}
            <div>
              <Label htmlFor="company_name" className="text-gray-300">Nome da Empresa *</Label>
              <Input
                id="company_name"
                value={formData.company_name}
                onChange={(e) => setFormData(prev => ({ ...prev, company_name: e.target.value }))}
                className="mt-1 bg-gray-800 border-gray-700 text-white placeholder-gray-400"
                placeholder="Ex: Google, Microsoft, Startup XYZ"
              />
            </div>

            {/* Cargo */}
            <div>
              <Label htmlFor="position" className="text-gray-300">Cargo *</Label>
              <Input
                id="position"
                value={formData.position}
                onChange={(e) => setFormData(prev => ({ ...prev, position: e.target.value }))}
                className="mt-1 bg-gray-800 border-gray-700 text-white placeholder-gray-400"
                placeholder="Ex: Desenvolvedor Full Stack, Gerente de Projetos"
              />
            </div>

            {/* Ramo da empresa */}
            <div>
              <Label htmlFor="industry" className="text-gray-300">Ramo da Empresa *</Label>
              <Input
                id="industry"
                value={formData.industry}
                onChange={(e) => setFormData(prev => ({ ...prev, industry: e.target.value }))}
                className="mt-1 bg-gray-800 border-gray-700 text-white placeholder-gray-400"
                placeholder="Ex: Tecnologia, Saúde, Finanças"
              />
            </div>

            {/* Localização */}
            <div>
              <Label htmlFor="location" className="text-gray-300">Localização</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                className="mt-1 bg-gray-800 border-gray-700 text-white placeholder-gray-400"
                placeholder="Ex: São Paulo, SP - Brasil"
              />
            </div>

            {/* Datas */}
            <div className="grid grid-cols-2 gap-4">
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
              <div>
                <Label htmlFor="end_date" className="text-gray-300">
                  Data de Fim {!formData.is_current && '*'}
                </Label>
                <Input
                  id="end_date"
                  type="month"
                  value={formData.end_date || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, end_date: e.target.value }))}
                  disabled={formData.is_current}
                  className="mt-1 bg-gray-800 border-gray-700 text-white disabled:opacity-50"
                />
              </div>
            </div>

            {/* Checkbox para trabalho atual */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_current"
                checked={formData.is_current}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  is_current: e.target.checked,
                  end_date: e.target.checked ? '' : prev.end_date
                }))}
                className="w-4 h-4 text-purple-600 bg-gray-800 border-gray-600 rounded focus:ring-purple-500"
              />
              <Label htmlFor="is_current" className="text-gray-300">
                Trabalho atual
              </Label>
            </div>

            {/* Resumo */}
            <div>
              <Label htmlFor="summary" className="text-gray-300">Resumo *</Label>
              <Textarea
                id="summary"
                value={formData.summary}
                onChange={(e) => setFormData(prev => ({ ...prev, summary: e.target.value }))}
                className="mt-1 bg-gray-800 border-gray-700 text-white placeholder-gray-400 min-h-[100px]"
                placeholder="Descreva suas principais responsabilidades e conquistas..."
              />
            </div>

            {/* Habilidades */}
            <div>
              <Label className="text-gray-300">Principais Habilidades</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="Adicionar habilidade..."
                  className="bg-gray-800 border-gray-700 text-white placeholder-gray-400"
                  onKeyPress={(e) => e.key === 'Enter' && addSkill()}
                />
                <Button
                  onClick={addSkill}
                  disabled={!newSkill.trim()}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.skills.map((skill, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="bg-purple-600/20 text-purple-300 border-purple-500/30 flex items-center gap-2"
                  >
                    {skill}
                    <button
                      onClick={() => removeSkill(skill)}
                      className="hover:text-red-400 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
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
              disabled={saving || !formData.company_name || !formData.position || !formData.industry || !formData.start_date || (!formData.is_current && !formData.end_date) || !formData.summary}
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
              Tem certeza que deseja remover esta experiência?
            </p>
            {experienceToDelete && (
              <div className="bg-gray-800 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Building className="w-4 h-4 text-purple-400" />
                  <span className="text-white font-medium">{experienceToDelete.company_name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-300">{experienceToDelete.position}</span>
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