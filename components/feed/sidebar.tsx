"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useSuggestions } from "@/hooks/use-suggestions"
import { useConnections } from "@/hooks/use-connections"
import { Profile } from "@/lib/types"
import { useEffect } from "react"
import Link from "next/link"

interface SidebarProps {
  userId?: string
}

export function Sidebar({ userId }: SidebarProps) {
  const { suggestions, loading: suggestionsLoading, fetchSuggestions } = useSuggestions(userId)
  const { followUser, hasAnyConnection, loading: connectionsLoading } = useConnections(userId)

  useEffect(() => {
    if (userId) {
      fetchSuggestions()
    }
  }, [userId])

  const handleFollow = async (suggestionId: string) => {
    try {
      console.log('Seguindo usuário:', suggestionId)
      await followUser({ following_id: suggestionId })
      // Recarregar sugestões após seguir
      await fetchSuggestions()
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
      {/* Suggestions */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader className="pb-3">
          <CardTitle className="text-white text-lg">Sugestões para Você</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {suggestionsLoading ? (
            <div className="text-gray-400 text-sm">Carregando sugestões...</div>
          ) : suggestions.length === 0 ? (
            <div className="text-gray-400 text-sm">Nenhuma sugestão disponível</div>
          ) : (
            suggestions.map((suggestion) => (
              <div key={suggestion.id} className="flex items-center justify-between">
                <Link 
                  href={`/profile/${suggestion.id}`}
                  className="flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer"
                >
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={suggestion.avatar_url || "/placeholder.svg"} />
                    <AvatarFallback className="bg-purple-600 text-white text-sm">
                      {getDisplayName(suggestion)?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="text-white text-sm font-medium hover:text-purple-300 transition-colors">
                      {getDisplayName(suggestion) || 'Usuário'}
                    </h4>
                    <p className="text-gray-400 text-xs">
                      {getDisplayRole(suggestion)}
                    </p>
                  </div>
                </Link>
                <Button 
                  size="sm" 
                  className="bg-purple-600 hover:bg-purple-700 text-white text-xs px-3 py-1 h-auto"
                  onClick={() => handleFollow(suggestion.id)}
                  disabled={connectionsLoading || hasAnyConnection(suggestion.id)}
                >
                  {hasAnyConnection(suggestion.id) ? 'Seguindo' : 'Seguir'}
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}
