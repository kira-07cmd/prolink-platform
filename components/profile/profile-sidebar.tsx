"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useConnections } from "@/hooks/use-connections"
import { Profile } from "@/lib/types"
import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"

interface ProfileSidebarProps {
  profileId: string
  currentUserId?: string
}

export function ProfileSidebar({ profileId, currentUserId }: ProfileSidebarProps) {
  const { connections, loading: connectionsLoading, followUser, isFollowing } = useConnections(currentUserId)
  const [mutualConnections, setMutualConnections] = useState<Profile[]>([])
  const [loadingMutual, setLoadingMutual] = useState(false)
  
  const supabase = createClient()

  // Buscar conexões em comum
  const fetchMutualConnections = async () => {
    if (!currentUserId || !profileId) return
    
    setLoadingMutual(true)
    try {
      // Buscar conexões do usuário atual
      const { data: currentUserConnections, error: currentError } = await supabase
        .from('connections')
        .select('following_id')
        .eq('follower_id', currentUserId)
        .eq('status', 'accepted')

      if (currentError) throw currentError

      // Buscar conexões do perfil visualizado
      const { data: profileConnections, error: profileError } = await supabase
        .from('connections')
        .select('following_id')
        .eq('follower_id', profileId)
        .eq('status', 'accepted')

      if (profileError) throw profileError

      // Encontrar conexões em comum
      const currentFollowing = currentUserConnections?.map(c => c.following_id) || []
      const profileFollowing = profileConnections?.map(c => c.following_id) || []
      const mutualIds = currentFollowing.filter(id => 
        profileFollowing.includes(id) && id !== currentUserId && id !== profileId
      )

      if (mutualIds.length > 0) {
        // Buscar dados dos perfis em comum
        const { data: mutualProfiles, error: profilesError } = await supabase
          .from('profiles')
          .select('*')
          .in('id', mutualIds)
          .limit(5)

        if (profilesError) throw profilesError
        setMutualConnections(mutualProfiles || [])
      }
    } catch (error) {
      console.error('Erro ao buscar conexões em comum:', error)
    } finally {
      setLoadingMutual(false)
    }
  }

  useEffect(() => {
    if (currentUserId && profileId) {
      fetchMutualConnections()
    }
  }, [currentUserId, profileId])

  const handleFollow = async (connectionId: string) => {
    try {
      await followUser({ following_id: connectionId })
    } catch (error) {
      console.error('Erro ao seguir usuário:', error)
    }
  }

  const getDisplayName = (profile: Profile) => {
    return profile.account_type === 'company' ? profile.company_name : profile.full_name
  }

  const getDisplayRole = (profile: Profile) => {
    if (profile.account_type === 'company') {
      return 'Empresa'
    }
    return profile.bio || 'Usuário'
  }

  return (
    <div className="space-y-6">
      {/* Connections */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-white text-lg">Conexões em Comum</CardTitle>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-purple-400 hover:text-purple-300 text-sm p-0"
            onClick={() => window.location.href = '/connections'}
          >
            + Adicionar
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {loadingMutual ? (
            <div className="text-gray-400 text-sm">Carregando conexões...</div>
          ) : mutualConnections.length === 0 ? (
            <div className="text-gray-400 text-sm">Nenhuma conexão em comum</div>
          ) : (
            mutualConnections.map((connection) => (
              <div key={connection.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={connection.avatar_url || "/placeholder.svg"} />
                    <AvatarFallback className="bg-purple-600 text-white text-sm">
                      {getDisplayName(connection)?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="text-white text-sm font-medium">
                      {getDisplayName(connection) || 'Usuário'}
                    </h4>
                    <p className="text-gray-400 text-xs">
                      {getDisplayRole(connection)}
                      {connection.location && ` • ${connection.location}`}
                    </p>
                  </div>
                </div>
                <Button 
                  size="sm" 
                  className="bg-purple-600 hover:bg-purple-700 text-white text-xs px-3 py-1 h-auto"
                  onClick={() => handleFollow(connection.id)}
                  disabled={connectionsLoading || isFollowing(connection.id)}
                >
                  {isFollowing(connection.id) ? 'Seguindo' : 'Seguir'}
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Certifications - Placeholder para futuras implementações */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-white text-lg">Certificações</CardTitle>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-purple-400 hover:text-purple-300 text-sm p-0"
            onClick={() => {
              // TODO: Implementar modal de adicionar certificação
              console.log('Adicionar certificação')
            }}
          >
            + Adicionar
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-gray-400 text-sm text-center py-4">
            Nenhuma certificação adicionada ainda
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
