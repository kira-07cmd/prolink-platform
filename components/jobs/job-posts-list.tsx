"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useJobPosts } from "@/hooks/use-job-posts"
import { Profile } from "@/lib/types"
import { Briefcase, MapPin, Calendar } from "lucide-react"

export function JobPostsList() {
  const { posts, loading, error } = useJobPosts()

  const getDisplayName = (profile: Profile) => {
    return profile.account_type === 'company' ? profile.company_name : profile.full_name
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return 'agora'
    if (diffInHours < 24) return `${diffInHours}h`
    return `${Math.floor(diffInHours / 24)}d`
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="bg-gray-900 border-gray-800">
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-gray-700 rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-700 rounded w-1/3 mb-2"></div>
                    <div className="h-3 bg-gray-700 rounded w-1/4"></div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-700 rounded"></div>
                  <div className="h-4 bg-gray-700 rounded w-3/4"></div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <Card className="bg-gray-900 border-gray-800">
        <CardContent className="p-6 text-center">
          <p className="text-gray-400">Erro ao carregar posts de vaga</p>
        </CardContent>
      </Card>
    )
  }

  if (posts.length === 0) {
    return (
      <Card className="bg-gray-900 border-gray-800">
        <CardContent className="p-6 text-center">
          <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-white text-lg font-medium mb-2">Nenhum post de vaga encontrado</h3>
          <p className="text-gray-400">Ainda não há posts de vaga disponíveis. Seja o primeiro a compartilhar uma oportunidade!</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <Card key={post.id} className="bg-gray-900 border-gray-800 hover:border-purple-500/50 transition-colors">
          <CardContent className="p-6">
            {/* Header do post */}
            <div className="flex items-center gap-3 mb-4">
              <Avatar className="w-12 h-12">
                <AvatarImage src={post.author?.avatar_url || "/placeholder.svg"} />
                <AvatarFallback className="bg-purple-600 text-white">
                  {getDisplayName(post.author!)?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-white font-medium">
                    {getDisplayName(post.author!) || 'Usuário'}
                  </h3>
                  <Badge variant="secondary" className="bg-purple-600/20 text-purple-400 border-purple-500/30">
                    <Briefcase className="w-3 h-3 mr-1" />
                    Post de Vaga
                  </Badge>
                </div>
                <div className="flex items-center gap-4 text-gray-400 text-sm">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {formatTimeAgo(post.created_at)}
                  </span>
                  {post.author?.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {post.author.location}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Conteúdo do post */}
            <div className="mb-4">
              <p className="text-white leading-relaxed whitespace-pre-wrap">
                {post.content}
              </p>
            </div>

            {/* Imagem se houver */}
            {post.image_url && (
              <div className="mb-4">
                <img
                  src={post.image_url}
                  alt="Imagem do post"
                  className="w-full h-64 object-cover rounded-lg"
                />
              </div>
            )}

            {/* Métricas de engajamento */}
            <div className="flex items-center gap-6 text-gray-400 text-sm pt-4 border-t border-gray-800">
              <span>{post.likes_count} curtidas</span>
              <span>{post.comments_count} comentários</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
