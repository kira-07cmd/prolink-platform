"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useComments } from "@/hooks/use-comments"
import { Post, Profile } from "@/lib/types"
import { Send, Trash2, MoreHorizontal } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { createClient } from "@/lib/supabase/client"

interface CommentsModalProps {
  isOpen: boolean
  onClose: () => void
  post: Post
  currentUserId: string
  onCommentAdded?: () => void
  onCommentDeleted?: () => void
}

export function CommentsModal({ isOpen, onClose, post, currentUserId, onCommentAdded, onCommentDeleted }: CommentsModalProps) {
  const [newComment, setNewComment] = useState("")
  const [currentUser, setCurrentUser] = useState<Profile | null>(null)
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  
  const { comments, loading, submitting, addComment, deleteComment } = useComments({
    postId: post.id,
    userId: currentUserId
  })
  
  const { toast } = useToast()
  const supabase = createClient()

  // Buscar perfil do usuário atual
  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', currentUserId)
          .single()
        
        setCurrentUser(profile)
      } catch (error) {
        console.error('Erro ao buscar perfil do usuário:', error)
      }
    }

    if (currentUserId) {
      fetchCurrentUser()
    }
  }, [currentUserId])

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!newComment.trim()) {
      toast({
        title: "Erro",
        description: "Por favor, escreva um comentário",
        variant: "destructive"
      })
      return
    }

    try {
      await addComment(newComment.trim())
      setNewComment("")
      // Não mostrar toast de sucesso para melhor UX
      onCommentAdded?.()
    } catch (error: any) {
      console.error('Erro ao adicionar comentário:', error)
      // Só mostrar toast se for um erro real, não um erro silencioso
      if (error?.message && !error.message.includes('vazio')) {
        toast({
          title: "Erro",
          description: error.message || "Não foi possível adicionar o comentário",
          variant: "destructive"
        })
      }
    }
  }

  const handleDeleteComment = async (commentId: string) => {
    try {
      await deleteComment(commentId)
      setOpenDropdown(null)
      // Não mostrar toast de sucesso para melhor UX
      onCommentDeleted?.()
    } catch (error: any) {
      console.error('Erro ao deletar comentário:', error)
      // Só mostrar toast se for um erro real
      if (error?.message) {
        toast({
          title: "Erro",
          description: error.message || "Não foi possível deletar o comentário",
          variant: "destructive"
        })
      }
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

  const getDisplayName = (profile: any) => {
    if (profile?.account_type === 'company') {
      return profile.company_name || 'Empresa'
    }
    return profile?.full_name || 'Usuário'
  }

  const isCommentOwner = (comment: any) => {
    return comment.author_id === currentUserId
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gray-900 border-gray-800 max-w-2xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-white text-lg">Comentários</DialogTitle>
        </DialogHeader>
        
        {/* Post Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-gray-800">
          <Avatar className="w-10 h-10">
            <AvatarImage src={post.author?.avatar_url || "/placeholder.svg"} />
            <AvatarFallback className="bg-purple-600 text-white">
              {getDisplayName(post.author).charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h3 className="text-white font-medium">{getDisplayName(post.author)}</h3>
            <p className="text-gray-400 text-sm line-clamp-2">{post.content}</p>
          </div>
        </div>

        {/* Comments List */}
        <div className="flex-1 overflow-y-auto space-y-4 py-4">
          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex gap-3">
                  <div className="w-8 h-8 bg-gray-700 rounded-full animate-pulse"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-700 rounded w-1/4 animate-pulse"></div>
                    <div className="h-4 bg-gray-700 rounded w-3/4 animate-pulse"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : comments.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-400">Nenhum comentário ainda</p>
              <p className="text-gray-500 text-sm mt-1">Seja o primeiro a comentar!</p>
            </div>
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className="flex gap-3">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={comment.profiles?.avatar_url || "/placeholder.svg"} />
                  <AvatarFallback className="bg-purple-600 text-white text-xs">
                    {getDisplayName(comment.profiles).charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-white font-medium text-sm">
                      {getDisplayName(comment.profiles)}
                    </h4>
                    <span className="text-gray-500 text-xs">
                      {formatTimeAgo(comment.created_at)}
                    </span>
                    {isCommentOwner(comment) && (
                      <div className="relative ml-auto">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-gray-400 hover:text-white p-1 h-auto"
                          onClick={() => setOpenDropdown(openDropdown === comment.id ? null : comment.id)}
                        >
                          <MoreHorizontal className="w-3 h-3" />
                        </Button>
                        
                        {openDropdown === comment.id && (
                          <div className="absolute right-0 top-6 bg-gray-800 border border-gray-700 rounded-md shadow-lg z-10 min-w-[120px]">
                            <button
                              onClick={() => handleDeleteComment(comment.id)}
                              className="w-full px-3 py-2 text-left text-red-400 hover:text-red-300 hover:bg-red-500/10 flex items-center gap-2 text-sm"
                            >
                              <Trash2 className="w-3 h-3" />
                              Deletar
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <p className="text-gray-300 text-sm leading-relaxed">{comment.content}</p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Add Comment Form */}
        {currentUser && (
          <form onSubmit={handleSubmitComment} className="border-t border-gray-800 pt-4">
            <div className="flex gap-3">
              <Avatar className="w-8 h-8">
                <AvatarImage src={currentUser.avatar_url || "/placeholder.svg"} />
                <AvatarFallback className="bg-purple-600 text-white text-xs">
                  {getDisplayName(currentUser).charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <Textarea
                  placeholder="Adicione um comentário..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="bg-gray-800 border-gray-700 text-white placeholder-gray-400 resize-none min-h-[40px] max-h-[120px]"
                  maxLength={500}
                />
                <div className="flex justify-between items-center mt-2">
                  <span className="text-gray-500 text-xs">
                    {newComment.length}/500
                  </span>
                  <Button
                    type="submit"
                    disabled={submitting || !newComment.trim()}
                    size="sm"
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                  >
                    {submitting ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
