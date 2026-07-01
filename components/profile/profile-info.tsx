"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { MapPin, Edit, Building, User, Mail, Copy, UserPlus, UserCheck, UserX, Phone } from "lucide-react"
import { Profile } from "@/lib/types"
import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { useConnections } from "@/hooks/use-connections"

interface ProfileInfoProps {
  profile: Profile
  currentUserId?: string
}

export function ProfileInfo({ profile, currentUserId }: ProfileInfoProps) {
  const [stats, setStats] = useState({
    followers: 0,
    following: 0,
    posts: 0
  })
  const [loading, setLoading] = useState(true)
  const [contactModalOpen, setContactModalOpen] = useState(false)
  const [unfollowModalOpen, setUnfollowModalOpen] = useState(false)
  
  const supabase = createClient()
  const router = useRouter()
  const { toast } = useToast()
  const displayName = profile.account_type === "company" ? profile.company_name : profile.full_name
  const isOwnProfile = currentUserId === profile.id
  
  // Hook de conexões
  const { 
    followUser, 
    unfollowUser, 
    isFollowing, 
    hasPendingConnection, 
    hasAnyConnection,
    loading: connectionsLoading 
  } = useConnections(currentUserId)

  // Buscar estatísticas do perfil
  useEffect(() => {
    const fetchStats = async () => {
      if (!profile.id) return
      
      setLoading(true)
      try {
        // Buscar seguidores (pessoas que seguem este perfil)
        const { count: followersCount } = await supabase
          .from('connections')
          .select('*', { count: 'exact', head: true })
          .eq('following_id', profile.id)
          .eq('status', 'accepted')

        // Buscar seguindo (pessoas que este perfil segue)
        const { count: followingCount } = await supabase
          .from('connections')
          .select('*', { count: 'exact', head: true })
          .eq('follower_id', profile.id)
          .eq('status', 'accepted')

        // Buscar posts (posts criados por este perfil)
        const { count: postsCount } = await supabase
          .from('posts')
          .select('*', { count: 'exact', head: true })
          .eq('author_id', profile.id)

        console.log('Estatísticas do perfil:', {
          profileId: profile.id,
          followers: followersCount || 0,
          following: followingCount || 0,
          posts: postsCount || 0
        })

        setStats({
          followers: followersCount || 0,
          following: followingCount || 0,
          posts: postsCount || 0
        })
      } catch (error) {
        console.error('Erro ao buscar estatísticas:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [profile.id])

  const handleEditProfile = () => {
    window.location.href = '/settings/profile'
  }

  const handleFollowersClick = () => {
    router.push('/connections?tab=followers')
  }

  const handleFollowingClick = () => {
    router.push('/connections?tab=following')
  }

  const handleContactClick = () => {
    setContactModalOpen(true)
  }

  const handleFollowClick = async () => {
    if (!currentUserId || isOwnProfile) return
    
    try {
      // Se já está seguindo (conexão aceita), mostrar confirmação
      if (isFollowing(profile.id)) {
        setUnfollowModalOpen(true)
      } 
      // Se tem conexão pendente, cancelar a solicitação
      else if (hasPendingConnection(profile.id)) {
        await unfollowUser(profile.id)
      } 
      // Se não tem nenhuma conexão, seguir
      else {
        await followUser({ following_id: profile.id })
      }
    } catch (error) {
      console.error('Erro ao seguir/deixar de seguir:', error)
    }
  }

  const handleConfirmUnfollow = async () => {
    try {
      await unfollowUser(profile.id)
      setUnfollowModalOpen(false)
    } catch (error) {
      console.error('Erro ao deixar de seguir:', error)
    }
  }

  const copyEmailToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(profile.email || '')
      toast({
        title: "Email copiado!",
        description: "O email foi copiado para a área de transferência.",
      })
    } catch (err) {
      console.error('Erro ao copiar email:', err)
      toast({
        title: "Erro",
        description: "Não foi possível copiar o email.",
        variant: "destructive"
      })
    }
  }

  const copyPhoneToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(profile.phone || '')
      toast({
        title: "Telefone copiado!",
        description: "O número de telefone foi copiado para a área de transferência.",
      })
    } catch (err) {
      console.error('Erro ao copiar telefone:', err)
      toast({
        title: "Erro",
        description: "Não foi possível copiar o telefone.",
        variant: "destructive"
      })
    }
  }

  return (
    <div className="pt-16 md:pt-18 lg:pt-20 pb-6 px-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold text-white">{displayName || "Nome não definido"}</h1>
            <Badge 
              variant="secondary" 
              className={profile.account_type === 'company' 
                ? "bg-blue-600/20 text-blue-400 border-blue-500/30" 
                : "bg-purple-600/20 text-purple-400 border-purple-500/30"
              }
            >
              {profile.account_type === 'company' ? (
                <>
                  <Building className="w-3 h-3 mr-1" />
                  Empresa
                </>
              ) : (
                <>
                  <User className="w-3 h-3 mr-1" />
                  Pessoa
                </>
              )}
            </Badge>
          </div>
          
          {profile.professional_title && (
            <p className="text-gray-300 text-lg mb-3">{profile.professional_title}</p>
          )}

          {profile.location && (
            <div className="flex items-center gap-2 text-gray-400 mb-4">
              <MapPin className="w-4 h-4" />
              <span className="text-sm">{profile.location}</span>
            </div>
          )}

          <div className="flex items-center gap-8 text-sm mb-4">
            <div 
              className="text-center cursor-pointer hover:opacity-80 transition-opacity"
              onClick={handleFollowersClick}
            >
              <div className="text-white font-semibold text-lg">
                {loading ? '...' : stats.followers.toLocaleString()}
              </div>
              <div className="text-gray-400">seguidores</div>
            </div>
            <div 
              className="text-center cursor-pointer hover:opacity-80 transition-opacity"
              onClick={handleFollowingClick}
            >
              <div className="text-white font-semibold text-lg">
                {loading ? '...' : stats.following.toLocaleString()}
              </div>
              <div className="text-gray-400">seguindo</div>
            </div>
            <div className="text-center">
              <div className="text-white font-semibold text-lg">
                {loading ? '...' : stats.posts.toLocaleString()}
              </div>
              <div className="text-gray-400">posts</div>
            </div>
          </div>

          {/* Botões de Ação */}
          <div className="flex gap-3 mb-4">
            {/* Botão de Contato */}
            {profile.email && (
              <Button
                onClick={handleContactClick}
                variant="outline"
                className="border-purple-600 text-purple-400 hover:bg-purple-600/10 flex items-center gap-2"
              >
                <Mail className="w-4 h-4" />
                Contato
              </Button>
            )}
            
            {/* Botão de Seguir */}
            {!isOwnProfile && currentUserId && (
              <Button
                onClick={handleFollowClick}
                disabled={connectionsLoading}
                className={`flex items-center gap-2 ${
                  isFollowing(profile.id) 
                    ? "bg-red-600 hover:bg-red-700 text-white" 
                    : hasPendingConnection(profile.id)
                    ? "bg-yellow-600 hover:bg-yellow-700 text-white"
                    : "bg-purple-600 hover:bg-purple-700 text-white"
                }`}
              >
                {isFollowing(profile.id) ? (
                  <>
                    <UserX className="w-4 h-4" />
                    Deixar de seguir
                  </>
                ) : hasPendingConnection(profile.id) ? (
                  <>
                    <UserX className="w-4 h-4" />
                    Cancelar solicitação
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    Seguir
                  </>
                )}
              </Button>
            )}
          </div>

          {profile.bio && <p className="text-gray-300 text-sm leading-relaxed mb-4 max-w-2xl">{profile.bio}</p>}

          {profile.website && (
            <a 
              href={profile.website} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-gray-400 text-sm hover:text-purple-400 transition-colors"
            >
              {profile.website}
            </a>
          )}
        </div>

        {isOwnProfile && (
          <Button 
            className="bg-purple-600 hover:bg-purple-700 text-white"
            onClick={handleEditProfile}
          >
            <Edit className="w-4 h-4 mr-2" />
            Editar perfil
          </Button>
        )}
      </div>

      {/* Modal de Contato */}
      <Dialog open={contactModalOpen} onOpenChange={setContactModalOpen}>
        <DialogContent className="sm:max-w-[400px] bg-gray-900 border-gray-800">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Mail className="w-5 h-5 text-purple-400" />
              Informações de Contato
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Email
              </label>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white">
                  {profile.email}
                </div>
                <Button
                  onClick={copyEmailToClipboard}
                  variant="outline"
                  size="sm"
                  className="border-gray-600 text-gray-300 hover:bg-gray-800"
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {profile.phone && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Celular
                </label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white">
                    {profile.phone}
                  </div>
                  <Button
                    onClick={copyPhoneToClipboard}
                    variant="outline"
                    size="sm"
                    className="border-gray-600 text-gray-300 hover:bg-gray-800"
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
            
            <div className="flex gap-3">
              <Button
                onClick={() => window.open(`mailto:${profile.email}`, '_blank')}
                className="bg-purple-600 hover:bg-purple-700 text-white flex-1"
              >
                <Mail className="w-4 h-4 mr-2" />
                Enviar Email
              </Button>
              
              {profile.phone && (
                <Button
                  onClick={() => {
                    const phoneNumber = profile.phone?.replace(/\D/g, '') || ''
                    window.open(`https://wa.me/55${phoneNumber}`, '_blank')
                  }}
                  className="bg-green-600 hover:bg-green-700 text-white flex-1"
                >
                  <Phone className="w-4 h-4 mr-2" />
                  WhatsApp
                </Button>
              )}
              
              <Button
                onClick={() => setContactModalOpen(false)}
                variant="outline"
                className="border-gray-600 text-gray-300 hover:bg-gray-800"
              >
                Fechar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de Confirmação para Deixar de Seguir */}
      <Dialog open={unfollowModalOpen} onOpenChange={setUnfollowModalOpen}>
        <DialogContent className="sm:max-w-[400px] bg-gray-900 border-gray-800">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <UserX className="w-5 h-5 text-red-400" />
              Deixar de Seguir
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <p className="text-gray-300">
              Tem certeza que deseja deixar de seguir <strong>{displayName}</strong>?
            </p>
            <p className="text-gray-400 text-sm">
              Você não verá mais as postagens desta pessoa no seu feed.
            </p>
          </div>

          <DialogFooter className="flex gap-3">
            <Button
              onClick={() => setUnfollowModalOpen(false)}
              variant="outline"
              className="border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleConfirmUnfollow}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              <UserX className="w-4 h-4 mr-2" />
              Deixar de Seguir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
