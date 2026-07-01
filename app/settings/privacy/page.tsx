"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { FeedHeader } from "@/components/feed/feed-header"
import { User, Lock, Bell, Shield, Palette, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"

interface Profile {
  id: string
  full_name?: string
  company_name?: string
  bio?: string
  location?: string
  avatar_url?: string
  account_type: string
}

interface PrivacySettings {
  public_profile: boolean
  show_online_status: boolean
  search_history: boolean
}

export default function PrivacySettingsPage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [privacySettings, setPrivacySettings] = useState<PrivacySettings>({
    public_profile: true,
    show_online_status: true,
    search_history: true
  })
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    const fetchData = async () => {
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
      }

      // Buscar configurações de privacidade (se existirem)
      try {
        const { data: settingsData, error: settingsError } = await supabase
          .from("privacy_settings")
          .select("*")
          .eq("user_id", user.id)
          .single()

        if (settingsError && settingsError.code !== 'PGRST116') {
          console.error("Erro ao buscar configurações de privacidade:", settingsError)
        }

        if (settingsData) {
          setPrivacySettings({
            public_profile: settingsData.public_profile ?? true,
            show_online_status: settingsData.show_online_status ?? true,
            search_history: settingsData.search_history ?? true
          })
        }
      } catch (error) {
        console.error("Erro ao buscar configurações de privacidade:", error)
        // Manter valores padrão se houver erro
      }

      setIsLoading(false)
    }

    fetchData()
  }, [router])

  const handleToggle = async (setting: keyof PrivacySettings) => {
    console.log("Toggle clicado:", setting, "Valor atual:", privacySettings[setting])
    const newValue = !privacySettings[setting]
    const newSettings = { ...privacySettings, [setting]: newValue }
    
    console.log("Novo valor:", newValue, "Novas configurações:", newSettings)
    
    // Atualizar estado local primeiro para feedback imediato
    setPrivacySettings(newSettings)
    setIsSaving(true)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      setIsSaving(false)
      return
    }

    try {
      console.log("Salvando configurações de privacidade:", newSettings)
      
      // Primeiro, tentar atualizar se já existir
      const { data: existingData, error: selectError } = await supabase
        .from("privacy_settings")
        .select("id")
        .eq("user_id", user.id)
        .single()

      if (selectError && selectError.code !== 'PGRST116') {
        console.error("Erro ao verificar configurações existentes:", selectError)
        throw selectError
      }

      let error
      if (existingData) {
        // Atualizar configurações existentes
        const { error: updateError } = await supabase
          .from("privacy_settings")
          .update({
            public_profile: newSettings.public_profile,
            show_online_status: newSettings.show_online_status,
            search_history: newSettings.search_history,
            updated_at: new Date().toISOString()
          })
          .eq("user_id", user.id)
        
        error = updateError
      } else {
        // Inserir novas configurações
        const { error: insertError } = await supabase
          .from("privacy_settings")
          .insert({
            user_id: user.id,
            public_profile: newSettings.public_profile,
            show_online_status: newSettings.show_online_status,
            search_history: newSettings.search_history
          })
        
        error = insertError
      }

      if (error) {
        console.error("Erro do Supabase:", error)
        throw error
      }

      console.log("Configurações de privacidade salvas com sucesso!")
      toast({
        title: "Configurações salvas!",
        description: "Suas preferências de privacidade foram atualizadas.",
        className: "bg-green-600 border-green-500 text-white",
      })
    } catch (error: any) {
      console.error("Erro ao salvar configurações de privacidade:", error)
      
      // Reverter o estado em caso de erro
      setPrivacySettings(privacySettings)
      
      toast({
        title: "Erro ao salvar",
        description: error.message || "Não foi possível salvar suas configurações. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen relative overflow-hidden" style={{
        background: 'linear-gradient(135deg, #000000 0%, #0a0a0a 25%, #1a0a1a 50%, #2a0a2a 75%, #000000 100%)'
      }}>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-white">Carregando...</div>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="min-h-screen relative overflow-hidden" style={{
        background: 'linear-gradient(135deg, #000000 0%, #0a0a0a 25%, #1a0a1a 50%, #2a0a2a 75%, #000000 100%)'
      }}>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-white">Perfil não encontrado</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen relative overflow-hidden" style={{
      background: 'linear-gradient(135deg, #000000 0%, #0a0a0a 25%, #1a0a1a 50%, #2a0a2a 75%, #000000 100%)'
    }}>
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
                  className="flex items-center gap-3 p-3 rounded-lg text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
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
                  className="flex items-center gap-3 p-3 rounded-lg bg-purple-600 text-white"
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
                <h1 className="text-white text-2xl font-bold">Configurações de Privacidade</h1>
              </div>
              
              <div className="space-y-6">
                {/* Perfil Público */}
                <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                  <div className="flex-1">
                    <h3 className="text-white text-lg font-semibold mb-1">Perfil público</h3>
                    <p className="text-gray-400 text-sm">
                      Permitir que seu perfil seja visível para todos
                    </p>
                  </div>
                  <Switch
                    checked={privacySettings.public_profile}
                    onCheckedChange={() => handleToggle('public_profile')}
                    disabled={isSaving}
                  />
                </div>

                {/* Mostrar Status Online */}
                <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                  <div className="flex-1">
                    <h3 className="text-white text-lg font-semibold mb-1">Mostrar status online</h3>
                    <p className="text-gray-400 text-sm">
                      Permitir que outros vejam quando você está online
                    </p>
                  </div>
                  <Switch
                    checked={privacySettings.show_online_status}
                    onCheckedChange={() => handleToggle('show_online_status')}
                    disabled={isSaving}
                  />
                </div>

                {/* Histórico de Pesquisa */}
                <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                  <div className="flex-1">
                    <h3 className="text-white text-lg font-semibold mb-1">Histórico de pesquisa</h3>
                    <p className="text-gray-400 text-sm">
                      Salvar seu histórico de pesquisa para recomendações melhores
                    </p>
                  </div>
                  <Switch
                    checked={privacySettings.search_history}
                    onCheckedChange={() => handleToggle('search_history')}
                    disabled={isSaving}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
