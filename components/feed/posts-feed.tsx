"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Heart, MessageCircle, Share, MoreHorizontal, Trash2 } from "lucide-react"
import { usePosts } from "@/hooks/use-posts"
import { Post } from "@/lib/types"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { PostImageModal } from "@/components/feed/post-image-modal"
// import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useToast } from "@/hooks/use-toast"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { createClient } from "@/lib/supabase/client"
import { CommentsModal } from "@/components/feed/comments-modal"

interface PostsFeedProps {
  userId?: string
}

export function PostsFeed({ userId }: PostsFeedProps) {
  const { posts, loading, toggleLike, deletePost, refetch } = usePosts(userId)
  const [likingPosts, setLikingPosts] = useState<Set<string>>(new Set())
  const [isImageModalOpen, setIsImageModalOpen] = useState(false)
  const [selectedImage, setSelectedImage] = useState<{url: string, authorName: string} | null>(null)
  const [deletingPosts, setDeletingPosts] = useState<Set<string>>(new Set())
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<{postId: string, postContent: string} | null>(null)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [commentsModalOpen, setCommentsModalOpen] = useState(false)
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)
  const router = useRouter()
  const { toast } = useToast()

  // Obter usuário logado
  useEffect(() => {
    const getCurrentUser = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      setCurrentUserId(user?.id || null)
    }
    getCurrentUser()
  }, [])

  // Debug: monitorar mudanças no openDropdown
  useEffect(() => {
    console.log('Estado openDropdown mudou para:', openDropdown)
  }, [openDropdown])

  const handleLike = async (postId: string) => {
    if (likingPosts.has(postId)) return // Prevenir múltiplos cliques
    
    setLikingPosts(prev => new Set(prev).add(postId))
    try {
      await toggleLike(postId)
    } catch (error) {
      console.error('Erro ao curtir post:', error)
    } finally {
      setLikingPosts(prev => {
        const newSet = new Set(prev)
        newSet.delete(postId)
        return newSet
      })
    }
  }

  const handleComment = (post: Post) => {
    setSelectedPost(post)
    setCommentsModalOpen(true)
  }

  const handleShare = (post: Post) => {
    // Compartilhar via Web Share API se disponível
    if (navigator.share) {
      navigator.share({
        title: `Post de ${post.author?.full_name || post.author?.company_name}`,
        text: post.content,
        url: window.location.href
      }).catch(console.error)
    } else {
      // Fallback: copiar para clipboard
      navigator.clipboard.writeText(`${post.content}\n\n${window.location.href}`)
        .then(() => {
          // TODO: Mostrar toast de sucesso
          console.log('Link copiado para clipboard')
        })
        .catch(console.error)
    }
  }

  const handleAvatarClick = (authorId: string) => {
    router.push(`/profile?id=${authorId}`)
  }

  const handleImageClick = (imageUrl: string, authorName: string) => {
    setSelectedImage({ url: imageUrl, authorName })
    setIsImageModalOpen(true)
  }

  // Verificar se o post pertence ao usuário logado
  const isPostOwner = (post: Post) => {
    return currentUserId && post.author?.id === currentUserId
  }

  const handleDeletePost = (postId: string, postContent: string) => {
    console.log('handleDeletePost chamado para postId:', postId)
    
    // Verificação adicional de segurança
    const post = posts.find(p => p.id === postId)
    if (!post || !isPostOwner(post)) {
      toast({
        title: "Erro",
        description: "Você não tem permissão para deletar este post.",
        variant: "destructive"
      })
      return
    }
    
    setConfirmDelete({ postId, postContent })
    setOpenDropdown(null)
  }

  const confirmDeletePost = async () => {
    if (!confirmDelete) return
    
    const { postId } = confirmDelete
    
    // Verificação final de segurança
    const post = posts.find(p => p.id === postId)
    if (!post || !isPostOwner(post)) {
      toast({
        title: "Erro",
        description: "Você não tem permissão para deletar este post.",
        variant: "destructive"
      })
      setConfirmDelete(null)
      return
    }
    
    if (deletingPosts.has(postId)) return // Prevenir múltiplos cliques
    
    setDeletingPosts(prev => new Set(prev).add(postId))
    try {
      console.log('Chamando deletePost...')
      await deletePost(postId)
      console.log('deletePost executado com sucesso')
      toast({
        title: "Sucesso",
        description: "Post deletado com sucesso!"
      })
    } catch (error) {
      console.error('Erro ao deletar post:', error)
      toast({
        title: "Erro",
        description: "Não foi possível deletar o post. Tente novamente.",
        variant: "destructive"
      })
    } finally {
      setDeletingPosts(prev => {
        const newSet = new Set(prev)
        newSet.delete(postId)
        return newSet
      })
      setConfirmDelete(null)
    }
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)
    
    if (diffInSeconds < 60) return 'agora'
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}d`
    return date.toLocaleDateString('pt-BR')
  }

  const getDisplayName = (post: Post) => {
    if (post.author?.account_type === 'company') {
      return post.author.company_name || 'Empresa'
    }
    return post.author?.full_name || 'Usuário'
  }

  if (loading) {
    return (
      <div className="space-y-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-gray-900 rounded-lg border border-gray-800 p-4">
            <div className="animate-pulse">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gray-700 rounded-full"></div>
                <div>
                  <div className="h-4 bg-gray-700 rounded w-24 mb-2"></div>
                  <div className="h-3 bg-gray-700 rounded w-16"></div>
                </div>
              </div>
              <div className="space-y-2 mb-4">
                <div className="h-4 bg-gray-700 rounded w-full"></div>
                <div className="h-4 bg-gray-700 rounded w-3/4"></div>
              </div>
              <div className="flex gap-6">
                <div className="h-4 bg-gray-700 rounded w-16"></div>
                <div className="h-4 bg-gray-700 rounded w-20"></div>
                <div className="h-4 bg-gray-700 rounded w-16"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {posts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">Nenhum post encontrado</p>
          <p className="text-gray-500 text-sm mt-2">Seja o primeiro a compartilhar algo!</p>
        </div>
      ) : (
        posts.map((post) => (
          <div key={post.id} className="bg-gray-900 rounded-lg border border-gray-800 mb-6">
            {/* Post Header */}
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Avatar 
                  className="w-10 h-10 cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => handleAvatarClick(post.author?.id || '')}
                >
                  <AvatarImage src={post.author?.avatar_url || "/placeholder.svg"} />
                  <AvatarFallback className="bg-purple-600 text-white">
                    {getDisplayName(post).charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 
                    className="text-white font-medium cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => handleAvatarClick(post.author?.id || '')}
                  >
                    {getDisplayName(post)}
                  </h3>
                  <div className="flex items-center gap-2 text-gray-400 text-sm">
                    <span>{post.author?.account_type === 'company' ? 'Empresa' : 'Profissional'}</span>
                    <span>•</span>
                    <span>{formatTimeAgo(post.created_at)}</span>
                  </div>
                </div>
              </div>
              {/* Botão de 3 pontos - apenas para posts próprios */}
              {isPostOwner(post) && (
                <div className="relative">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-gray-400 hover:text-white"
                    onClick={() => {
                      console.log('Botão 3 pontos clicado para post:', post.id)
                      const newDropdown = openDropdown === post.id ? null : post.id
                      console.log('Abrindo dropdown para:', newDropdown)
                      setOpenDropdown(newDropdown)
                    }}
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                
                {openDropdown === post.id && (
                  <div 
                    className="absolute right-0 top-8 bg-gray-800 border border-gray-700 rounded-md shadow-lg z-[9999] min-w-[160px]"
                    onClick={(e) => {
                      console.log('Dropdown clicado')
                      e.stopPropagation()
                    }}
                  >
                    <button
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        console.log('Botão deletar clicado para post:', post.id)
                        handleDeletePost(post.id, post.content)
                      }}
                      disabled={deletingPosts.has(post.id)}
                      className="w-full px-3 py-2 text-left text-red-400 hover:text-red-300 hover:bg-red-500/10 flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                      style={{ pointerEvents: 'auto' }}
                    >
                      {deletingPosts.has(post.id) ? (
                        <>
                          <div className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                          Deletando...
                        </>
                      ) : (
                        <>
                          <Trash2 className="w-4 h-4" />
                          Deletar Post
                        </>
                      )}
                    </button>
                  </div>
                )}
                </div>
              )}
            </div>

            {/* Post Content */}
            <div className="px-4 pb-4">
              <p className="text-white leading-relaxed mb-4">{post.content}</p>
              {post.image_url && (
                <div className="rounded-lg overflow-hidden">
                  <img 
                    src={post.image_url} 
                    alt="Post content" 
                    className="w-full h-auto max-h-96 object-cover cursor-pointer hover:opacity-90 transition-opacity" 
                    onClick={() => handleImageClick(post.image_url!, getDisplayName(post))}
                  />
                </div>
              )}
            </div>

            {/* Post Actions */}
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-800">
              <div className="flex items-center gap-6">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className={`flex items-center gap-2 ${
                    post.is_liked 
                      ? 'text-red-400 hover:text-red-300' 
                      : 'text-gray-400 hover:text-red-400'
                  }`}
                  onClick={() => handleLike(post.id)}
                  disabled={likingPosts.has(post.id)}
                >
                  <Heart className={`w-4 h-4 ${post.is_liked ? 'fill-current' : ''}`} />
                  {post.likes_count}
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-gray-400 hover:text-blue-400 flex items-center gap-2"
                  onClick={() => handleComment(post)}
                >
                  <MessageCircle className="w-4 h-4" />
                  {post.comments_count || 0}
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-gray-400 hover:text-green-400 flex items-center gap-2"
                  onClick={() => handleShare(post)}
                >
                  <Share className="w-4 h-4" />
                </Button>
              </div>
              <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                </svg>
              </Button>
            </div>
          </div>
        ))
      )}

      {/* Modal para visualizar imagem do post */}
      {selectedImage && (
        <PostImageModal
          open={isImageModalOpen}
          onOpenChange={setIsImageModalOpen}
          imageUrl={selectedImage.url}
          authorName={selectedImage.authorName}
        />
      )}

      {/* Modal de Confirmação de Deleção */}
      <Dialog open={!!confirmDelete} onOpenChange={() => setConfirmDelete(null)}>
        <DialogContent className="bg-gray-900 border-gray-800">
          <DialogHeader>
            <DialogTitle className="text-white">Confirmar Exclusão</DialogTitle>
            <DialogDescription className="text-gray-400">
              Tem certeza que deseja deletar este post? Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          
          {confirmDelete && (
            <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
              <p className="text-gray-300 text-sm">
                <span className="text-gray-500">Conteúdo do post:</span>
                <br />
                {confirmDelete.postContent.length > 100 
                  ? `${confirmDelete.postContent.substring(0, 100)}...` 
                  : confirmDelete.postContent
                }
              </p>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setConfirmDelete(null)}
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              Cancelar
            </Button>
            <Button
              onClick={confirmDeletePost}
              disabled={deletingPosts.has(confirmDelete?.postId || '')}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {deletingPosts.has(confirmDelete?.postId || '') ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Deletando...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Deletar Post
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de Comentários */}
      {selectedPost && currentUserId && (
        <CommentsModal
          isOpen={commentsModalOpen}
          onClose={() => {
            setCommentsModalOpen(false)
            setSelectedPost(null)
          }}
          post={selectedPost}
          currentUserId={currentUserId}
          onCommentAdded={() => {
            // O hook usePosts já atualiza automaticamente via eventos
            // Não precisa fazer nada aqui, o evento COMMENT_ADDED já é tratado
          }}
          onCommentDeleted={() => {
            // O hook usePosts já atualiza automaticamente via eventos
            // Não precisa fazer nada aqui, o evento COMMENT_DELETED já é tratado
          }}
        />
      )}
    </div>
  )
}
