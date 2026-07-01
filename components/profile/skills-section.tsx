"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useToast } from "@/hooks/use-toast"
import { X, Plus } from "lucide-react"

interface Profile {
  id: string
  interests?: string[]
}

interface SkillsSectionProps {
  profile: Profile
  isOwnProfile?: boolean
}

export function SkillsSection({ profile, isOwnProfile = false }: SkillsSectionProps) {
  const [skills, setSkills] = useState<string[]>(profile.interests || [])
  const [newSkill, setNewSkill] = useState("")
  const [loading, setLoading] = useState(false)
  const supabase = createClient()
  const { toast } = useToast()

  const addSkill = async () => {
    if (!newSkill.trim() || skills.includes(newSkill.trim())) {
      return
    }

    setLoading(true)
    try {
      const updatedSkills = [...skills, newSkill.trim()]
      
      const { error } = await supabase
        .from('profiles')
        .update({ interests: updatedSkills })
        .eq('id', profile.id)

      if (error) throw error

      setSkills(updatedSkills)
      setNewSkill("")
      
      toast({
        title: "Sucesso",
        description: "Habilidade adicionada com sucesso!"
      })
    } catch (error) {
      console.error('Erro ao adicionar habilidade:', error)
      toast({
        title: "Erro",
        description: "Não foi possível adicionar a habilidade",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const removeSkill = async (skillToRemove: string) => {
    setLoading(true)
    try {
      const updatedSkills = skills.filter(skill => skill !== skillToRemove)
      
      const { error } = await supabase
        .from('profiles')
        .update({ interests: updatedSkills })
        .eq('id', profile.id)

      if (error) throw error

      setSkills(updatedSkills)
      
      toast({
        title: "Sucesso",
        description: "Habilidade removida com sucesso!"
      })
    } catch (error) {
      console.error('Erro ao remover habilidade:', error)
      toast({
        title: "Erro",
        description: "Não foi possível remover a habilidade",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addSkill()
    }
  }

  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-white text-lg">Habilidades</CardTitle>
        {isOwnProfile && (
          <div className="flex gap-2">
            <Input
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Adicionar habilidade"
              className="bg-gray-800 border-gray-700 text-white text-sm w-40"
              disabled={loading}
            />
            <Button
              onClick={addSkill}
              disabled={loading || !newSkill.trim()}
              size="sm"
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        )}
      </CardHeader>
      <CardContent>
        {skills.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {skills.map((skill, index) => (
              <Badge
                key={index}
                variant="secondary"
                className="bg-gray-800 text-gray-300 hover:bg-purple-600 hover:text-white transition-colors cursor-pointer group"
              >
                {skill}
                {isOwnProfile && (
                  <button
                    onClick={() => removeSkill(skill)}
                    className="ml-2 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    disabled={loading}
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </Badge>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-400 text-sm">Nenhuma habilidade adicionada ainda</p>
            <p className="text-gray-500 text-xs mt-1">Adicione suas habilidades para mostrar suas competências</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
