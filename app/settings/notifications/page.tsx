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

interface NotificationSettings {
  new_connections: boolean
  messages: boolean
  recommended_jobs: boolean
  connection_updates: boolean
}

export default function NotificationSettingsPage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    new_connections: true,
    messages: true,
    recommended_jobs: true,
    connection_updates: false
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

      // Buscar configurações de notificação (se existirem)
      try {
        const { data: settingsData, error: settingsError } = await supabase
          .from("notification_settings")
          .select("*")
          .eq("user_id", user.id)
          .single()

        if (settingsError && settingsError.code !== 'PGRST116') {
          console.error("Erro ao buscar configurações:", settingsError)
        }

        if (settingsData) {
          setNotificationSettings({
            new_connections: settingsData.new_connections ?? true,
            messages: settingsData.messages ?? true,
            recommended_jobs: settingsData.recommended_jobs ?? true,
            connection_updates: settingsData.connection_updates ?? false
          })
        }
      } catch (error) {
        console.error("Erro ao buscar configurações de notificação:", error)
        // Manter valores padrão se houver erro
      }

      setIsLoading(false)
    }

    fetchData()
  }, [router])

  const handleToggle = async (setting: keyof NotificationSettings) => {
    console.log("Toggle clicado:", setting, "Valor atual:", notificationSettings[setting])
    const newValue = !notificationSettings[setting]
    const newSettings = { ...notificationSettings, [setting]: newValue }
    
    console.log("Novo valor:", newValue, "Novas configurações:", newSettings)
    
    // Atualizar estado local primeiro para feedback imediato
    setNotificationSettings(newSettings)
    setIsSaving(true)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      setIsSaving(false)
      return
    }

    try {
      console.log("Salvando configurações:", newSettings)
      
      // Primeiro, tentar atualizar se já existir
      const { data: existingData, error: selectError } = await supabase
        .from("notification_settings")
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
          .from("notification_settings")
          .update({
            new_connections: newSettings.new_connections,
            messages: newSettings.messages,
            recommended_jobs: newSettings.recommended_jobs,
            connection_updates: newSettings.connection_updates,
            updated_at: new Date().toISOString()
          })
          .eq("user_id", user.id)
        
        error = updateError
      } else {
        // Inserir novas configurações
        const { error: insertError } = await supabase
          .from("notification_settings")
          .insert({
            user_id: user.id,
            new_connections: newSettings.new_connections,
            messages: newSettings.messages,
            recommended_jobs: newSettings.recommended_jobs,
            connection_updates: newSettings.connection_updates
          })
        
        error = insertError
      }

      if (error) {
        console.error("Erro do Supabase:", error)
        throw error
      }

      console.log("Configurações salvas com sucesso!")
      toast({
        title: "Configurações salvas!",
        description: "Suas preferências de notificação foram atualizadas.",
        className: "bg-green-600 border-green-500 text-white",
      })
    } catch (error: any) {
      console.error("Erro ao salvar configurações:", error)
      
      // Reverter o estado em caso de erro
      setNotificationSettings(notificationSettings)
      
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
                  className="flex items-center gap-3 p-3 rounded-lg bg-purple-600 text-white"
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
                <h1 className="text-white text-2xl font-bold">Configurações de Notificações</h1>
              </div>
              
              <div className="space-y-6">
                {/* Novas Conexões */}
                <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                  <div className="flex-1">
                    <h3 className="text-white text-lg font-semibold mb-1">Novas conexões</h3>
                    <p className="text-gray-400 text-sm">
                      Receba notificações quando alguém se conectar com você
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.new_connections}
                    onCheckedChange={() => handleToggle('new_connections')}
                    disabled={isSaving}
                  />
                </div>

                {/* Mensagens */}
                <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                  <div className="flex-1">
                    <h3 className="text-white text-lg font-semibold mb-1">Mensagens</h3>
                    <p className="text-gray-400 text-sm">
                      Notificações de novas mensagens
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.messages}
                    onCheckedChange={() => handleToggle('messages')}
                    disabled={isSaving}
                  />
                </div>

                {/* Vagas Recomendadas */}
                <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                  <div className="flex-1">
                    <h3 className="text-white text-lg font-semibold mb-1">Vagas recomendadas</h3>
                    <p className="text-gray-400 text-sm">
                      Receba notificações de vagas que combinam com seu perfil
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.recommended_jobs}
                    onCheckedChange={() => handleToggle('recommended_jobs')}
                    disabled={isSaving}
                  />
                </div>

                {/* Atualizações de Conexões */}
                <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                  <div className="flex-1">
                    <h3 className="text-white text-lg font-semibold mb-1">Atualizações de conexões</h3>
                    <p className="text-gray-400 text-sm">
                      Saiba quando suas conexões postarem atualizações
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.connection_updates}
                    onCheckedChange={() => handleToggle('connection_updates')}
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
