"use client"

import { useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useConnections } from "@/hooks/use-connections"
import { useSuggestions } from "@/hooks/use-suggestions"
import { Profile } from "@/lib/types"
import { Users, UserPlus, UserCheck, UserX } from "lucide-react"

interface ConnectionsListProps {
  userId?: string
}

export function ConnectionsList({ userId }: ConnectionsListProps) {
  const { 
    followers, 
    following, 
    loading: connectionsLoading, 
    followUser, 
    unfollowUser, 
    updateConnection,
    isFollowing,
    hasAnyConnection
  } = useConnections(userId)
  
  const { 
    suggestions, 
    loading: suggestionsLoading, 
    fetchSuggestions 
  } = useSuggestions(userId)

  const searchParams = useSearchParams()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("following")

  // Definir aba ativa baseada no parâmetro de query
  useEffect(() => {
    const tab = searchParams.get('tab')
    if (tab && ['following', 'followers', 'pending', 'suggestions'].includes(tab)) {
      setActiveTab(tab)
    }
  }, [searchParams])

  const handleFollow = async (suggestionId: string) => {
    try {
      await followUser({ following_id: suggestionId })
      // Recarregar sugestões após seguir
      fetchSuggestions()
    } catch (error) {
      console.error('Erro ao seguir usuário:', error)
    }
  }

  const handleUnfollow = async (followingId: string) => {
    try {
      await unfollowUser(followingId)
    } catch (error) {
      console.error('Erro ao deixar de seguir:', error)
    }
  }

  const handleAcceptConnection = async (connectionId: string) => {
    try {
      await updateConnection(connectionId, { status: 'accepted' })
    } catch (error) {
      console.error('Erro ao aceitar conexão:', error)
    }
  }

  const handleRejectConnection = async (connectionId: string) => {
    try {
      await updateConnection(connectionId, { status: 'blocked' })
    } catch (error) {
      console.error('Erro ao rejeitar conexão:', error)
    }
  }

  const handleProfileClick = (profileId: string) => {
    router.push(`/profile?id=${profileId}`)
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

  const ConnectionCard = ({ connection, type }: { connection: any, type: 'follower' | 'following' }) => {
    const profile = type === 'follower' ? connection.follower : connection.following
    const isPending = connection.status === 'pending'
    
    return (
      <Card className="bg-gray-900 border-gray-800">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div 
              className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => handleProfileClick(profile?.id || '')}
            >
              <Avatar className="w-12 h-12">
                <AvatarImage src={profile?.avatar_url || "/placeholder.svg"} />
                <AvatarFallback className="bg-purple-600 text-white">
                  {getDisplayName(profile)?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>
              <div>
                <h4 className="text-white font-medium">
                  {getDisplayName(profile) || 'Usuário'}
                </h4>
                <p className="text-gray-400 text-sm">
                  {getDisplayRole(profile)}
                  {profile?.location && ` • ${profile.location}`}
                </p>
                {isPending && type === 'follower' && (
                  <p className="text-yellow-400 text-xs">Aguardando aprovação</p>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              {type === 'following' && (
                <Button
                  size="sm"
                  variant="outline"
                  className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white"
                  onClick={() => handleUnfollow(connection.following_id)}
                >
                  <UserX className="w-4 h-4 mr-1" />
                  {isPending ? 'Cancelar solicitação' : 'Deixar de seguir'}
                </Button>
              )}
              {type === 'follower' && isPending && (
                <>
                  <Button
                    size="sm"
                    className="bg-green-600 hover:bg-green-700 text-white"
                    onClick={() => handleAcceptConnection(connection.id)}
                  >
                    <UserCheck className="w-4 h-4 mr-1" />
                    Aceitar
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white"
                    onClick={() => handleRejectConnection(connection.id)}
                  >
                    <UserX className="w-4 h-4 mr-1" />
                    Rejeitar
                  </Button>
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  const SuggestionCard = ({ suggestion }: { suggestion: Profile }) => (
    <Card className="bg-gray-900 border-gray-800">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div 
            className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => handleProfileClick(suggestion.id)}
          >
            <Avatar className="w-12 h-12">
              <AvatarImage src={suggestion.avatar_url || "/placeholder.svg"} />
              <AvatarFallback className="bg-purple-600 text-white">
                {getDisplayName(suggestion)?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
            <div>
              <h4 className="text-white font-medium">
                {getDisplayName(suggestion) || 'Usuário'}
              </h4>
              <p className="text-gray-400 text-sm">
                {getDisplayRole(suggestion)}
                {suggestion.location && ` • ${suggestion.location}`}
              </p>
            </div>
          </div>
          <Button
            size="sm"
            className="bg-purple-600 hover:bg-purple-700 text-white"
            onClick={() => handleFollow(suggestion.id)}
            disabled={connectionsLoading || hasAnyConnection(suggestion.id)}
          >
            <UserPlus className="w-4 h-4 mr-1" />
            {hasAnyConnection(suggestion.id) ? 'Seguindo' : 'Seguir'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList className="grid w-full grid-cols-4 bg-gray-800">
        <TabsTrigger value="following" className="data-[state=active]:bg-purple-600">
          <Users className="w-4 h-4 mr-2" />
          Seguindo ({following.length})
        </TabsTrigger>
        <TabsTrigger value="followers" className="data-[state=active]:bg-purple-600">
          <UserCheck className="w-4 h-4 mr-2" />
          Seguidores ({followers.filter(f => f.status === 'accepted').length})
        </TabsTrigger>
        <TabsTrigger value="pending" className="data-[state=active]:bg-purple-600">
          <UserPlus className="w-4 h-4 mr-2" />
          Pendentes ({followers.filter(f => f.status === 'pending').length})
        </TabsTrigger>
        <TabsTrigger value="suggestions" className="data-[state=active]:bg-purple-600">
          <UserPlus className="w-4 h-4 mr-2" />
          Sugestões
        </TabsTrigger>
      </TabsList>

      <TabsContent value="following" className="space-y-4 mt-6">
        {connectionsLoading ? (
          <div className="text-gray-400 text-center py-8">Carregando...</div>
        ) : following.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">Você ainda não está seguindo ninguém</p>
            <p className="text-gray-500 text-sm mt-2">Explore as sugestões para encontrar pessoas interessantes!</p>
          </div>
        ) : (
          following.map((connection) => (
            <ConnectionCard key={connection.id} connection={connection} type="following" />
          ))
        )}
      </TabsContent>

      <TabsContent value="followers" className="space-y-4 mt-6">
        {connectionsLoading ? (
          <div className="text-gray-400 text-center py-8">Carregando...</div>
        ) : followers.length === 0 ? (
          <div className="text-center py-12">
            <UserCheck className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">Você ainda não tem seguidores</p>
            <p className="text-gray-500 text-sm mt-2">Compartilhe conteúdo interessante para atrair seguidores!</p>
          </div>
        ) : (
          followers
            .filter(f => f.status === 'accepted')
            .map((connection) => (
              <ConnectionCard key={connection.id} connection={connection} type="follower" />
            ))
        )}
      </TabsContent>

      <TabsContent value="pending" className="space-y-4 mt-6">
        {connectionsLoading ? (
          <div className="text-gray-400 text-center py-8">Carregando...</div>
        ) : followers.filter(f => f.status === 'pending').length === 0 ? (
          <div className="text-center py-12">
            <UserPlus className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">Nenhuma solicitação pendente</p>
            <p className="text-gray-500 text-sm mt-2">Novas solicitações aparecerão aqui</p>
          </div>
        ) : (
          followers
            .filter(f => f.status === 'pending')
            .map((connection) => (
              <ConnectionCard key={connection.id} connection={connection} type="follower" />
            ))
        )}
      </TabsContent>

      <TabsContent value="suggestions" className="space-y-4 mt-6">
        {suggestionsLoading ? (
          <div className="text-gray-400 text-center py-8">Carregando sugestões...</div>
        ) : suggestions.length === 0 ? (
          <div className="text-center py-12">
            <UserPlus className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">Nenhuma sugestão disponível</p>
            <p className="text-gray-500 text-sm mt-2">Tente novamente mais tarde</p>
          </div>
        ) : (
          suggestions.map((suggestion) => (
            <SuggestionCard key={suggestion.id} suggestion={suggestion} />
          ))
        )}
      </TabsContent>
    </Tabs>
  )
}
