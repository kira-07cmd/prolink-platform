"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { FeedHeader } from "@/components/feed/feed-header"
import { User, Lock, Bell, Shield, Palette, ArrowLeft, Check } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"

interface Profile {
  id: string
  full_name?: string
  company_name?: string
  bio?: string
  location?: string
  phone?: string
  avatar_url?: string
  account_type: string
}

export default function ProfileSettingsPage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [formData, setFormData] = useState({
    fullName: "",
    professionalTitle: "",
    bio: "",
    location: "",
    phone: ""
  })
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    const fetchProfile = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        router.push("/auth/login")
        return
      }

      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single()

      if (profileData) {
        setProfile(profileData)
        setFormData({
          fullName: profileData.full_name || "",
          professionalTitle: profileData.professional_title || "",
          bio: profileData.bio || "",
          location: profileData.location || "",
          phone: profileData.phone || ""
        })
      }
      setIsLoading(false)
    }

    fetchProfile()
  }, [router])

  const formatPhoneNumber = (value: string) => {
    // Remove todos os caracteres não numéricos
    const numbers = value.replace(/\D/g, '')
    
    // Aplica a máscara (XX) XXXXX-XXXX
    if (numbers.length <= 2) {
      return numbers
    } else if (numbers.length <= 7) {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`
    } else {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`
    }
  }

  const handleInputChange = (field: string, value: string) => {
    if (field === 'phone') {
      // Aplica a máscara apenas se o valor não estiver vazio
      const formattedValue = value ? formatPhoneNumber(value) : ''
      setFormData(prev => ({ ...prev, [field]: formattedValue }))
    } else {
      setFormData(prev => ({ ...prev, [field]: value }))
    }
  }

  const handleSave = async () => {
    if (!profile) return

    setIsSaving(true)
    const supabase = createClient()

    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: formData.fullName,
          professional_title: formData.professionalTitle,
          bio: formData.bio,
          location: formData.location,
          phone: formData.phone,
          updated_at: new Date().toISOString()
        })
        .eq("id", profile.id)

      if (error) throw error

      // Atualizar o estado local
      setProfile(prev => prev ? {
        ...prev,
        full_name: formData.fullName,
        professional_title: formData.professionalTitle,
        bio: formData.bio,
        location: formData.location,
        phone: formData.phone
      } : null)

      toast({
        title: "Perfil atualizado!",
        description: "Suas alterações foram salvas com sucesso.",
        className: "bg-green-600 border-green-500 text-white",
      })
    } catch (error) {
      console.error("Erro ao salvar perfil:", error)
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar suas alterações. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white">Carregando...</div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white">Perfil não encontrado</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black">
      <FeedHeader profile={profile} />
      
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar de Navegação */}
          <div className="lg:col-span-1">
            <div className="bg-gray-900 rounded-lg p-4">
              <h2 className="text-white text-lg font-semibold mb-4">Configurações</h2>
              
              <nav className="space-y-2">
                <Link
                  href="/settings/profile"
                  className="flex items-center gap-3 p-3 rounded-lg bg-purple-600 text-white"
                >
                  <User className="w-5 h-5" />
                  <span>Perfil</span>
                </Link>
                
                <Link
                  href="/settings/account"
                  className="flex items-center gap-3 p-3 rounded-lg text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
                >
                  <Lock className="w-5 h-5" />
                  <span>Conta</span>
                </Link>
                
                <Link
                  href="/settings/notifications"
                  className="flex items-center gap-3 p-3 rounded-lg text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
                >
                  <Bell className="w-5 h-5" />
                  <span>Notificações</span>
                </Link>
                
                <Link
                  href="/settings/privacy"
                  className="flex items-center gap-3 p-3 rounded-lg text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
                >
                  <Shield className="w-5 h-5" />
                  <span>Privacidade</span>
                </Link>
                
                {/* Link de aparência temporariamente desativado */}
                {/* <Link
                  href="/settings/appearance"
                  className="flex items-center gap-3 p-3 rounded-lg text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
                >
                  <Palette className="w-5 h-5" />
                  <span>Aparência</span>
                </Link> */}
              </nav>
            </div>
          </div>

          {/* Conteúdo Principal */}
          <div className="lg:col-span-3">
            <div className="bg-gray-900 rounded-lg p-6">
              <div className="flex items-center gap-4 mb-6">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => router.push("/profile")}
                  className="text-gray-400 hover:text-white hover:bg-gray-800"
                >
                  <ArrowLeft className="w-4 h-4 mr-1" />
                  Voltar
                </Button>
                <h1 className="text-white text-2xl font-bold">Configurações de Perfil</h1>
              </div>
              
              <form className="space-y-6">
                <div>
                  <Label htmlFor="fullName" className="text-gray-300">
                    Nome completo
                  </Label>
                  <Input
                    id="fullName"
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => handleInputChange("fullName", e.target.value)}
                    className="mt-2 bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-purple-500"
                    placeholder="Seu nome completo"
                  />
                </div>

                <div>
                  <Label htmlFor="professionalTitle" className="text-gray-300">
                    Título profissional
                  </Label>
                  <Input
                    id="professionalTitle"
                    type="text"
                    value={formData.professionalTitle}
                    onChange={(e) => handleInputChange("professionalTitle", e.target.value)}
                    className="mt-2 bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-purple-500"
                    placeholder="Ex: Desenvolvedor Full Stack"
                  />
                </div>

                <div>
                  <Label htmlFor="bio" className="text-gray-300">
                    Biografia
                  </Label>
                  <Textarea
                    id="bio"
                    value={formData.bio}
                    onChange={(e) => handleInputChange("bio", e.target.value)}
                    className="mt-2 bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-purple-500 min-h-[100px]"
                    placeholder="Conte um pouco sobre você..."
                  />
                </div>

                <div>
                  <Label htmlFor="location" className="text-gray-300">
                    Localização
                  </Label>
                  <Input
                    id="location"
                    type="text"
                    value={formData.location}
                    onChange={(e) => handleInputChange("location", e.target.value)}
                    className="mt-2 bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-purple-500"
                    placeholder="Cidade, Estado"
                  />
                </div>

                <div>
                  <Label htmlFor="phone" className="text-gray-300">
                    Celular
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    className="mt-2 bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-purple-500"
                    placeholder="(51) 99999-9999"
                    maxLength={15}
                  />
                </div>

                <div className="pt-4">
                  <Button
                    type="button"
                    onClick={handleSave}
                    disabled={isSaving}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg transition-colors"
                  >
                    {isSaving ? (
                      <>
                        <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Salvando...
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4 mr-2" />
                        Salvar alterações
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
