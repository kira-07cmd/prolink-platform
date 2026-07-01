"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Edit, Save, X, Plus, Trash2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface AboutSectionProps {
  userId: string
  isOwnProfile: boolean
}

interface ProfileData {
  about?: string
  skills?: string[]
  languages?: string[]
}

export function AboutSection({ userId, isOwnProfile }: AboutSectionProps) {
  const [profileData, setProfileData] = useState<ProfileData>({
    about: "",
    skills: [],
    languages: []
  })
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [newSkill, setNewSkill] = useState("")
  const [newLanguage, setNewLanguage] = useState("")
  
  const supabase = createClient()
  const { toast } = useToast()

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('about, skills, languages')
          .eq('id', userId)
          .single()

        if (error) {
          // Se for erro de não encontrado (PGRST116), apenas usar valores padrão
          if (error.code === 'PGRST116') {
            setProfileData({
              about: "",
              skills: [],
              languages: []
            })
          } else {
            throw error
          }
        } else {
          setProfileData({
            about: data?.about || "",
            skills: data?.skills || [],
            languages: data?.languages || []
          })
        }
      } catch (error) {
        console.error('Erro ao buscar dados do perfil:', error)
        // Não mostrar erro ao usuário, apenas usar valores padrão
        setProfileData({
          about: "",
          skills: [],
          languages: []
        })
      } finally {
        setLoading(false)
      }
    }

    fetchProfileData()
  }, [userId])

  const handleSave = async () => {
    setSaving(true)
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          about: profileData.about,
          skills: profileData.skills,
          languages: profileData.languages,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)

      if (error) throw error

      toast({
        title: "Perfil atualizado!",
        description: "Suas informações foram salvas com sucesso.",
        className: "bg-green-600 border-green-500 text-white",
      })

      setIsEditing(false)
    } catch (error) {
      console.error('Erro ao salvar perfil:', error)
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar suas alterações. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setIsEditing(false)
    // Recarregar dados originais
    window.location.reload()
  }

  const addSkill = () => {
    if (newSkill.trim() && !profileData.skills?.includes(newSkill.trim())) {
      setProfileData(prev => ({
        ...prev,
        skills: [...(prev.skills || []), newSkill.trim()]
      }))
      setNewSkill("")
    }
  }

  const removeSkill = (skillToRemove: string) => {
    setProfileData(prev => ({
      ...prev,
      skills: prev.skills?.filter(skill => skill !== skillToRemove) || []
    }))
  }

  const addLanguage = () => {
    if (newLanguage.trim() && !profileData.languages?.includes(newLanguage.trim())) {
      setProfileData(prev => ({
        ...prev,
        languages: [...(prev.languages || []), newLanguage.trim()]
      }))
      setNewLanguage("")
    }
  }

  const removeLanguage = (languageToRemove: string) => {
    setProfileData(prev => ({
      ...prev,
      languages: prev.languages?.filter(language => language !== languageToRemove) || []
    }))
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-gray-800 rounded-lg p-6 animate-pulse">
          <div className="h-4 bg-gray-700 rounded w-1/4 mb-4"></div>
          <div className="h-20 bg-gray-700 rounded"></div>
        </div>
        <div className="bg-gray-800 rounded-lg p-6 animate-pulse">
          <div className="h-4 bg-gray-700 rounded w-1/4 mb-4"></div>
          <div className="h-8 bg-gray-700 rounded w-3/4"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-white text-xl font-semibold">Sobre</h2>
        {isOwnProfile && (
          <Button
            onClick={() => setIsEditing(!isEditing)}
            variant="outline"
            size="sm"
            className="border-gray-600 text-gray-300 hover:bg-gray-700"
          >
            {isEditing ? <X className="w-4 h-4 mr-2" /> : <Edit className="w-4 h-4 mr-2" />}
            {isEditing ? "Cancelar" : "Editar"}
          </Button>
        )}
      </div>

      <div className="space-y-6">
        {/* Quem sou eu */}
        <div>
          <h3 className="text-white text-lg font-semibold mb-3">Quem sou eu</h3>
          {isEditing ? (
            <Textarea
              value={profileData.about || ""}
              onChange={(e) => setProfileData(prev => ({ ...prev, about: e.target.value }))}
              placeholder="Conte um pouco sobre você..."
              className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 min-h-[120px]"
            />
          ) : (
            <p className="text-gray-300 leading-relaxed">
              {profileData.about || "Nenhuma informação sobre você foi adicionada ainda."}
            </p>
          )}
        </div>

        {/* Habilidades */}
        <div>
          <h3 className="text-white text-lg font-semibold mb-3">Habilidades</h3>
          {isEditing ? (
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="Adicionar habilidade..."
                  className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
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
              <div className="flex flex-wrap gap-2">
                {profileData.skills?.map((skill, index) => (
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
          ) : (
            <div className="flex flex-wrap gap-2">
              {profileData.skills && profileData.skills.length > 0 ? (
                profileData.skills.map((skill, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="bg-purple-600/20 text-purple-300 border-purple-500/30"
                  >
                    {skill}
                  </Badge>
                ))
              ) : (
                <p className="text-gray-400">Nenhuma habilidade adicionada ainda.</p>
              )}
            </div>
          )}
        </div>

        {/* Idiomas */}
        <div>
          <h3 className="text-white text-lg font-semibold mb-3">Idiomas</h3>
          {isEditing ? (
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={newLanguage}
                  onChange={(e) => setNewLanguage(e.target.value)}
                  placeholder="Adicionar idioma..."
                  className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                  onKeyPress={(e) => e.key === 'Enter' && addLanguage()}
                />
                <Button
                  onClick={addLanguage}
                  disabled={!newLanguage.trim()}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {profileData.languages?.map((language, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="bg-blue-600/20 text-blue-300 border-blue-500/30 flex items-center gap-2"
                  >
                    {language}
                    <button
                      onClick={() => removeLanguage(language)}
                      className="hover:text-red-400 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {profileData.languages && profileData.languages.length > 0 ? (
                profileData.languages.map((language, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="bg-blue-600/20 text-blue-300 border-blue-500/30"
                  >
                    {language}
                  </Badge>
                ))
              ) : (
                <p className="text-gray-400">Nenhum idioma adicionado ainda.</p>
              )}
            </div>
          )}
        </div>

        {/* Botões de ação (apenas no modo de edição) */}
        {isEditing && (
          <div className="flex gap-3 pt-4 border-t border-gray-700">
            <Button
              onClick={handleSave}
              disabled={saving}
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
                  Salvar alterações
                </>
              )}
            </Button>
            <Button
              onClick={handleCancel}
              variant="outline"
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              Cancelar
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
