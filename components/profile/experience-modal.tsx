"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Experience, CreateExperienceData } from "@/hooks/use-experiences"

interface ExperienceModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  experience?: Experience | null
  onSave: (data: CreateExperienceData) => Promise<void>
  onUpdate?: (id: string, data: Partial<CreateExperienceData>) => Promise<void>
}

export function ExperienceModal({ 
  open, 
  onOpenChange, 
  experience, 
  onSave, 
  onUpdate 
}: ExperienceModalProps) {
  const [formData, setFormData] = useState<CreateExperienceData>({
    company_name: "",
    position: "",
    description: "",
    start_date: "",
    end_date: "",
    is_current: false,
    location: ""
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (experience) {
      setFormData({
        company_name: experience.company_name,
        position: experience.position,
        description: experience.description || "",
        start_date: experience.start_date,
        end_date: experience.end_date || "",
        is_current: experience.is_current,
        location: experience.location || ""
      })
    } else {
      setFormData({
        company_name: "",
        position: "",
        description: "",
        start_date: "",
        end_date: "",
        is_current: false,
        location: ""
      })
    }
  }, [experience, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.company_name.trim() || !formData.position.trim() || !formData.start_date) {
      return
    }

    setLoading(true)
    
    try {
      if (experience && onUpdate) {
        await onUpdate(experience.id, formData)
      } else {
        await onSave(formData)
      }
      onOpenChange(false)
    } catch (error) {
      console.error('Erro ao salvar experiência:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: keyof CreateExperienceData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-gray-900 border-gray-800">
        <DialogHeader>
          <DialogTitle className="text-white">
            {experience ? 'Editar Experiência' : 'Adicionar Experiência'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Nome da Empresa */}
            <div>
              <Label htmlFor="company_name" className="text-white">Nome da Empresa *</Label>
              <Input
                id="company_name"
                value={formData.company_name}
                onChange={(e) => handleInputChange('company_name', e.target.value)}
                placeholder="Ex: Google, Microsoft..."
                className="bg-gray-800 border-gray-700 text-white"
                required
              />
            </div>

            {/* Cargo */}
            <div>
              <Label htmlFor="position" className="text-white">Cargo *</Label>
              <Input
                id="position"
                value={formData.position}
                onChange={(e) => handleInputChange('position', e.target.value)}
                placeholder="Ex: Desenvolvedor Frontend"
                className="bg-gray-800 border-gray-700 text-white"
                required
              />
            </div>

            {/* Localização */}
            <div>
              <Label htmlFor="location" className="text-white">Localização</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                placeholder="Ex: São Paulo, SP"
                className="bg-gray-800 border-gray-700 text-white"
              />
            </div>

            {/* Data de Início */}
            <div>
              <Label htmlFor="start_date" className="text-white">Data de Início *</Label>
              <Input
                id="start_date"
                type="date"
                value={formData.start_date}
                onChange={(e) => handleInputChange('start_date', e.target.value)}
                className="bg-gray-800 border-gray-700 text-white"
                required
              />
            </div>

            {/* Data de Fim */}
            <div>
              <Label htmlFor="end_date" className="text-white">Data de Fim</Label>
              <Input
                id="end_date"
                type="date"
                value={formData.end_date}
                onChange={(e) => handleInputChange('end_date', e.target.value)}
                className="bg-gray-800 border-gray-700 text-white"
                disabled={formData.is_current}
              />
            </div>
          </div>

          {/* Trabalho Atual */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="is_current"
              checked={formData.is_current}
              onCheckedChange={(checked) => handleInputChange('is_current', checked as boolean)}
              className="data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
            />
            <Label htmlFor="is_current" className="text-gray-300">
              Trabalho atual
            </Label>
          </div>

          {/* Descrição */}
          <div>
            <Label htmlFor="description" className="text-white">Descrição</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Descreva suas responsabilidades e conquistas..."
              className="bg-gray-800 border-gray-700 text-white min-h-[100px]"
            />
          </div>

          {/* Botões */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 border-gray-600 text-gray-300"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
            >
              {loading ? "Salvando..." : (experience ? "Atualizar" : "Adicionar")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
