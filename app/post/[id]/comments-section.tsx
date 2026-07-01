"use client"

import { useState, useEffect, useImperativeHandle, forwardRef } from "react"
import { Heart, MessageCircle, Send, Trash2, MoreHorizontal, ChevronDown, ChevronUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { useComments } from "@/hooks/use-comments"
import { createClient } from "@/lib/supabase/client"
import { LikesSection } from "./likes-section"
import { useToast } from "@/hooks/use-toast"

interface CommentsSectionProps {
  postId: string
  userId: string
}

export const CommentsSection = forwardRef<{ expandComments: () => void; expandLikes: () => void }, CommentsSectionProps>(
  ({ postId, userId }, ref) => {
    const [newComment, setNewComment] = useState("")
    const [userProfile, setUserProfile] = useState<any>(null)
    const [activeTab, setActiveTab] = useState<"likes" | "comments">("comments")
    const [isExpanded, setIsExpanded] = useState(false)
    const [openDropdown, setOpenDropdown] = useState<string | null>(null)
    const { comments, loading, submitting, addComment, deleteComment } = useComments({ postId, userId })
    const supabase = createClient()
    const { toast } = useToast()

    useImperativeHandle(ref, () => ({
      expandComments: () => {
        setActiveTab("comments")
        setIsExpanded(true)
      },
      expandLikes: () => {
        setActiveTab("likes")
        setIsExpanded(true)
      }
    }))

  // Buscar perfil do usuário
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const { data: profile, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", userId)
          .single()
        
        if (error) {
          console.warn('Erro ao buscar perfil do usuário:', error)
          return
        }
        
        setUserProfile(profile)
      } catch (error) {
        console.warn('Erro ao buscar perfil do usuário:', error)
      }
    }
    
    if (userId) {
      fetchUserProfile()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId])

  // Fechar dropdown ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (openDropdown) {
        setOpenDropdown(null)
      }
    }

    if (openDropdown) {
      document.addEventListener('click', handleClickOutside)
    }

    return () => {
      document.removeEventListener('click', handleClickOutside)
    }
  }, [openDropdown])

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim()) return

    await addComment(newComment)
    setNewComment("")
  }

  const handleDeleteComment = async (commentId: string) => {
    try {
      setOpenDropdown(null)
      await deleteComment(commentId)
      toast({
        title: "Sucesso",
        description: "Comentário deletado com sucesso",
        className: "bg-green-600 border-green-500 text-white"
      })
    } catch (error: any) {
      console.error('Erro ao deletar comentário:', error)
      toast({
        title: "Erro",
        description: error?.message || "Não foi possível deletar o comentário",
        variant: "destructive"
      })
      // Manter dropdown aberto em caso de erro para tentar novamente
      setOpenDropdown(commentId)
    }
  }

  const displayName = (profile: any) => {
    return profile?.account_type === "company" 
      ? profile.company_name 
      : profile?.full_name
  }

  return (
    <div className="bg-gray-800 rounded-2xl p-6">
      {/* Header com Tabs e Botão Minimizar/Maximizar */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-2">
          <Button
            variant={activeTab === "likes" ? "default" : "ghost"}
            size="sm"
            onClick={() => {
              setActiveTab("likes")
              setIsExpanded(true)
            }}
            className={activeTab === "likes" ? "bg-purple-600 hover:bg-purple-700 text-white" : "text-gray-400 hover:text-white"}
          >
            Curtidas
          </Button>
          <Button
            variant={activeTab === "comments" ? "default" : "ghost"}
            size="sm"
            onClick={() => {
              setActiveTab("comments")
              setIsExpanded(true)
            }}
            className={activeTab === "comments" ? "bg-purple-600 hover:bg-purple-700 text-white" : "text-gray-400 hover:text-white"}
          >
            Comentários
          </Button>
        </div>
        
        {isExpanded && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(false)}
            className="text-gray-400 hover:text-white"
          >
            <ChevronUp className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* Conteúdo Expandido */}
      {isExpanded ? (
        <>
          {activeTab === "likes" ? (
            <LikesSection postId={postId} />
          ) : (
            <>
              {/* Lista de Comentários */}
              <div className="space-y-4 mb-6">
                {loading ? (
                  <div className="text-center text-gray-400 py-4">
                    Carregando comentários...
                  </div>
                ) : comments.length === 0 ? (
                  <div className="text-center text-gray-400 py-4">
                    Nenhum comentário ainda. Seja o primeiro a comentar!
                  </div>
                ) : (
                  comments.map((comment) => {
                    const commentDisplayName = displayName(comment.profiles)
                    const isOwnComment = comment.author_id === userId

                    return (
                      <div key={comment.id} className="flex gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={comment.profiles?.avatar_url || "/placeholder.svg"} />
                          <AvatarFallback className="bg-purple-600 text-white text-xs">
                            {commentDisplayName?.charAt(0) || "U"}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-white text-sm font-medium">{commentDisplayName}</span>
                            {isOwnComment && (
                              <div className="relative ml-auto">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 w-6 p-0 text-gray-400 hover:text-white"
                                  onClick={(e) => {
                                    e.preventDefault()
                                    e.stopPropagation()
                                    setOpenDropdown(openDropdown === comment.id ? null : comment.id)
                                  }}
                                >
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                                
                                {openDropdown === comment.id && (
                                  <div className="absolute right-0 top-6 bg-gray-800 border border-gray-700 rounded-md shadow-lg z-10 min-w-[120px]">
                                    <button
                                      onClick={async (e) => {
                                        e.preventDefault()
                                        e.stopPropagation()
                                        await handleDeleteComment(comment.id)
                                      }}
                                      className="w-full px-3 py-2 text-left text-red-400 hover:text-red-300 hover:bg-red-500/10 flex items-center gap-2 text-sm"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                      Deletar
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                          
                          <p className="text-gray-300 text-sm mb-2">{comment.content}</p>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>

              {/* Campo de Comentário */}
              <form onSubmit={handleSubmitComment} className="flex gap-3 pt-4 border-t border-gray-700">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={userProfile?.avatar_url || "/placeholder.svg"} />
                  <AvatarFallback className="bg-purple-600 text-white text-xs">
                    {displayName(userProfile)?.charAt(0) || "U"}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 flex gap-2">
                  <Input
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Digitar..."
                    className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                    disabled={submitting}
                  />
                  <Button
                    type="submit"
                    size="sm"
                    disabled={!newComment.trim() || submitting}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-3"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </form>
            </>
          )}
        </>
      ) : (
        <div className="text-center text-gray-400 py-4">
          <p className="text-sm">Clique em uma aba para expandir</p>
        </div>
      )}
    </div>
  )
})

CommentsSection.displayName = "CommentsSection"
