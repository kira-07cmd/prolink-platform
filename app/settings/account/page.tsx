"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { FeedHeader } from "@/components/feed/feed-header"
import { User, Lock, Bell, Shield, Palette, ArrowLeft, Check, Trash2, LogOut, AlertTriangle } from "lucide-react"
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

interface User {
  id: string
  email?: string
}

export default function AccountSettingsPage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  })
  const [isLoading, setIsLoading] = useState(true)
  const [isUpdating, setIsUpdating] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [deleteConfirmation, setDeleteConfirmation] = useState("")
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient()
      const { data: { user: authUser } } = await supabase.auth.getUser()
      
      if (!authUser) {
        router.push("/auth/login")
        return
      }

      setUser(authUser)

      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authUser.id)
        .single()

      if (profileData) {
        setProfile(profileData)
      }
      setIsLoading(false)
    }

    fetchData()
  }, [router])

  const handlePasswordChange = (field: string, value: string) => {
    setPasswordData(prev => ({ ...prev, [field]: value }))
  }

  const handleUpdatePassword = async () => {
    if (!user) return

    // Validações
    if (!passwordData.currentPassword) {
      toast({
        title: "Erro",
        description: "Digite sua senha atual.",
        variant: "destructive",
      })
      return
    }

    if (!passwordData.newPassword) {
      toast({
        title: "Erro",
        description: "Digite uma nova senha.",
        variant: "destructive",
      })
      return
    }

    if (passwordData.newPassword.length < 6) {
      toast({
        title: "Erro",
        description: "A nova senha deve ter pelo menos 6 caracteres.",
        variant: "destructive",
      })
      return
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast({
        title: "Erro",
        description: "As senhas não coincidem.",
        variant: "destructive",
      })
      return
    }

    setIsUpdating(true)
    const supabase = createClient()

    try {
      // Atualizar senha
      const { error } = await supabase.auth.updateUser({
        password: passwordData.newPassword
      })

      if (error) throw error

      // Limpar campos
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      })

      toast({
        title: "Senha atualizada!",
        description: "Sua senha foi alterada com sucesso.",
        className: "bg-green-600 border-green-500 text-white",
      })
    } catch (error: any) {
      console.error("Erro ao atualizar senha:", error)
      toast({
        title: "Erro ao atualizar senha",
        description: error.message || "Não foi possível atualizar sua senha. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsUpdating(false)
    }
  }

  const handleDeleteAccountClick = () => {
    setDeleteModalOpen(true)
  }

  const handleDeleteAccount = async () => {
    if (!user) return

    if (deleteConfirmation !== "excluir conta") {
      toast({
        title: "Confirmação incorreta",
        description: "Digite 'excluir conta' para confirmar a exclusão.",
        variant: "destructive",
      })
      return
    }

    setIsDeleting(true)
    const supabase = createClient()

    try {
      console.log('🗑️ Iniciando exclusão da conta:', user.id)

      // 1. Deletar perfil da tabela profiles
      const { error: profileError } = await supabase
        .from('profiles')
        .delete()
        .eq('id', user.id)

      if (profileError) {
        console.error('❌ Erro ao deletar perfil:', profileError)
        throw new Error('Erro ao deletar perfil: ' + profileError.message)
      }

      console.log('✅ Perfil deletado com sucesso')

      // 2. Deletar posts do usuário
      const { error: postsError } = await supabase
        .from('posts')
        .delete()
        .eq('author_id', user.id)

      if (postsError) {
        console.error('❌ Erro ao deletar posts:', postsError)
        // Não falha a exclusão por causa dos posts
      } else {
        console.log('✅ Posts deletados com sucesso')
      }

      // 3. Deletar conexões do usuário
      const { error: connectionsError } = await supabase
        .from('connections')
        .delete()
        .or(`follower_id.eq.${user.id},following_id.eq.${user.id}`)

      if (connectionsError) {
        console.error('❌ Erro ao deletar conexões:', connectionsError)
        // Não falha a exclusão por causa das conexões
      } else {
        console.log('✅ Conexões deletadas com sucesso')
      }

      // 4. Deletar candidaturas do usuário
      const { error: applicationsError } = await supabase
        .from('applications')
        .delete()
        .eq('applicant_id', user.id)

      if (applicationsError) {
        console.error('❌ Erro ao deletar candidaturas:', applicationsError)
        // Não falha a exclusão por causa das candidaturas
      } else {
        console.log('✅ Candidaturas deletadas com sucesso')
      }

      // 5. Deletar vagas da empresa (se for empresa)
      if (profile?.account_type === 'company') {
        const { error: jobsError } = await supabase
          .from('jobs')
          .delete()
          .eq('company_id', user.id)

        if (jobsError) {
          console.error('❌ Erro ao deletar vagas:', jobsError)
          // Não falha a exclusão por causa das vagas
        } else {
          console.log('✅ Vagas deletadas com sucesso')
        }
      }

      // 6. Deletar likes do usuário
      const { error: likesError } = await supabase
        .from('likes')
        .delete()
        .eq('user_id', user.id)

      if (likesError) {
        console.error('❌ Erro ao deletar likes:', likesError)
        // Não falha a exclusão por causa dos likes
      } else {
        console.log('✅ Likes deletados com sucesso')
      }

      // 7. Deletar comentários do usuário
      const { error: commentsError } = await supabase
        .from('comments')
        .delete()
        .eq('author_id', user.id)

      if (commentsError) {
        console.error('❌ Erro ao deletar comentários:', commentsError)
        // Não falha a exclusão por causa dos comentários
      } else {
        console.log('✅ Comentários deletados com sucesso')
      }

      // 8. Deletar conversas do usuário
      const { error: conversationsError } = await supabase
        .from('conversations')
        .delete()
        .or(`participant_1_id.eq.${user.id},participant_2_id.eq.${user.id}`)

      if (conversationsError) {
        console.error('❌ Erro ao deletar conversas:', conversationsError)
        // Não falha a exclusão por causa das conversas
      } else {
        console.log('✅ Conversas deletadas com sucesso')
      }

      // 9. Deletar mensagens do usuário
      const { error: messagesError } = await supabase
        .from('messages')
        .delete()
        .eq('sender_id', user.id)

      if (messagesError) {
        console.error('❌ Erro ao deletar mensagens:', messagesError)
        // Não falha a exclusão por causa das mensagens
      } else {
        console.log('✅ Mensagens deletadas com sucesso')
      }

      // 10. Deletar certificados do usuário
      const { error: certificatesError } = await supabase
        .from('certificates')
        .delete()
        .eq('user_id', user.id)

      if (certificatesError) {
        console.error('❌ Erro ao deletar certificados:', certificatesError)
        // Não falha a exclusão por causa dos certificados
      } else {
        console.log('✅ Certificados deletados com sucesso')
      }

      // 11. Deletar experiências do usuário
      const { error: experiencesError } = await supabase
        .from('experiences')
        .delete()
        .eq('user_id', user.id)

      if (experiencesError) {
        console.error('❌ Erro ao deletar experiências:', experiencesError)
        // Não falha a exclusão por causa das experiências
      } else {
        console.log('✅ Experiências deletadas com sucesso')
      }

      // 12. Deletar skills do usuário
      const { error: skillsError } = await supabase
        .from('user_skills')
        .delete()
        .eq('user_id', user.id)

      if (skillsError) {
        console.error('❌ Erro ao deletar skills:', skillsError)
        // Não falha a exclusão por causa das skills
      } else {
        console.log('✅ Skills deletadas com sucesso')
      }

      // 13. Deletar conta do Supabase Auth (importante!)
      console.log('🔐 Deletando conta do Supabase Auth...')
      
      try {
        const { data: authResult, error: authError } = await supabase
          .rpc('delete_auth_user', { user_id: user.id })
        
        if (authError) {
          console.error('❌ Erro ao deletar conta do Auth:', authError)
          throw new Error('Erro ao deletar conta do Auth: ' + authError.message)
        } else if (authResult) {
          console.log('✅ Conta deletada do Supabase Auth com sucesso')
        } else {
          console.log('⚠️ Conta não encontrada no Auth ou já foi deletada')
        }
      } catch (authErr) {
        console.error('❌ Erro na função delete_auth_user:', authErr)
        
        // Mostrar instruções para limpeza manual
        toast({
          title: "Conta excluída parcialmente",
          description: "Dados deletados, mas pode ser necessário limpeza manual no banco. Execute o script LIMPAR_EMAIL_ESPECIFICO.sql no Supabase.",
          variant: "destructive",
        })
        
        // Fazer logout para limpar sessão
        await supabase.auth.signOut()
        router.push("/")
        return
      }

      console.log('🎉 Conta excluída completamente!')

      toast({
        title: "Conta excluída",
        description: "Sua conta e todos os dados foram excluídos permanentemente.",
        className: "bg-red-600 border-red-500 text-white",
      })

      // Redirecionar para página inicial
      router.push("/")
    } catch (error: any) {
      console.error("💥 Erro ao excluir conta:", error)
      toast({
        title: "Erro ao excluir conta",
        description: error.message || "Não foi possível excluir sua conta. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsDeleting(false)
      setDeleteModalOpen(false)
      setDeleteConfirmation("")
    }
  }

  const handleLogout = async () => {
    const supabase = createClient()
    
    try {
      await supabase.auth.signOut()
      toast({
        title: "Logout realizado",
        description: "Você foi desconectado com sucesso.",
        className: "bg-blue-600 border-blue-500 text-white",
      })
      router.push("/auth/login")
    } catch (error: any) {
      console.error("Erro ao fazer logout:", error)
      toast({
        title: "Erro ao fazer logout",
        description: "Não foi possível desconectar. Tente novamente.",
        variant: "destructive",
      })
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

  if (!profile || !user) {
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
                  className="flex items-center gap-3 p-3 rounded-lg bg-purple-600 text-white"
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
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => router.push("/profile")}
                    className="text-gray-400 hover:text-white hover:bg-gray-800"
                  >
                    <ArrowLeft className="w-4 h-4 mr-1" />
                    Voltar
                  </Button>
                  <h1 className="text-white text-2xl font-bold">Configurações da Conta</h1>
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-colors"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sair da Conta
                </Button>
              </div>
              
              <form className="space-y-6">
                {/* Campo Email - Oculto temporariamente */}
                {/* <div>
                  <Label htmlFor="email" className="text-white text-sm font-medium">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={user.email || ""}
                    disabled
                    className="mt-2 bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-purple-500"
                  />
                </div> */}

                {/* Campos de Senha */}
                <div>
                  <Label htmlFor="currentPassword" className="text-white text-sm font-medium">
                    Senha atual
                  </Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={(e) => handlePasswordChange("currentPassword", e.target.value)}
                    className="mt-2 bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-purple-500"
                    placeholder="Digite sua senha atual"
                  />
                </div>

                <div>
                  <Label htmlFor="newPassword" className="text-white text-sm font-medium">
                    Nova senha
                  </Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) => handlePasswordChange("newPassword", e.target.value)}
                    className="mt-2 bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-purple-500"
                    placeholder="Digite sua nova senha"
                  />
                </div>

                <div>
                  <Label htmlFor="confirmPassword" className="text-white text-sm font-medium">
                    Confirmar nova senha
                  </Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => handlePasswordChange("confirmPassword", e.target.value)}
                    className="mt-2 bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-purple-500"
                    placeholder="Confirme sua nova senha"
                  />
                </div>

                {/* Botões de Ação */}
                <div className="flex gap-4 pt-4">
                  <Button
                    type="button"
                    onClick={handleUpdatePassword}
                    disabled={isUpdating}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg transition-colors"
                  >
                    {isUpdating ? (
                      <>
                        <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Atualizando...
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4 mr-2" />
                        Atualizar senha
                      </>
                    )}
                  </Button>
                  
                  <Button
                    type="button"
                    onClick={handleDeleteAccountClick}
                    variant="outline"
                    className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white px-6 py-2 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Excluir conta
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Confirmação de Exclusão */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="sm:max-w-[500px] bg-gray-900 border-gray-800">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <div className="w-10 h-10 bg-red-600/20 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-400" />
              </div>
              Excluir Conta
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Esta ação é irreversível. Todos os seus dados serão perdidos permanentemente.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-red-300">
                  <p className="font-medium mb-2">⚠️ Atenção: Esta ação não pode ser desfeita!</p>
                  <ul className="space-y-1 text-red-200">
                    <li>• Todos os seus posts serão removidos</li>
                    <li>• Suas conexões serão perdidas</li>
                    <li>• Seus dados pessoais serão excluídos</li>
                    <li>• Você perderá acesso a todas as funcionalidades</li>
                  </ul>
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="deleteConfirmation" className="text-white text-sm font-medium">
                Para confirmar, digite <span className="text-red-400 font-mono">excluir conta</span>:
              </Label>
              <Input
                id="deleteConfirmation"
                type="text"
                value={deleteConfirmation}
                onChange={(e) => setDeleteConfirmation(e.target.value)}
                placeholder="Digite 'excluir conta'"
                className="mt-2 bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-red-500"
              />
            </div>
            
            <div className="flex gap-3 pt-4">
              <Button
                onClick={handleDeleteAccount}
                disabled={isDeleting || deleteConfirmation !== "excluir conta"}
                className="bg-red-600 hover:bg-red-700 text-white flex-1"
              >
                {isDeleting ? (
                  <>
                    <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Excluindo...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Excluir Conta
                  </>
                )}
              </Button>
              <Button
                onClick={() => {
                  setDeleteModalOpen(false)
                  setDeleteConfirmation("")
                }}
                variant="outline"
                className="border-gray-600 text-gray-300 hover:bg-gray-800"
              >
                Cancelar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
