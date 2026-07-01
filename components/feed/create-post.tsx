"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { usePosts } from "@/hooks/use-posts"
import { Profile } from "@/lib/types"
import { Image, Send, Type, FileText } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { ImageUpload } from "@/components/ui/image-upload"

interface CreatePostProps {
  profile: Profile
  userId: string
}

export function CreatePost({ profile, userId }: CreatePostProps) {
  const [content, setContent] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [postType, setPostType] = useState<'text' | 'image'>('text')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)
  
  const { createPost, refetch } = usePosts(userId)
  const { toast } = useToast()

  // Fechar ao clicar fora se não há conteúdo
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (cardRef.current && !cardRef.current.contains(event.target as Node)) {
        if (isExpanded && !content.trim() && !imageUrl) {
          setIsExpanded(false)
        }
      }
    }

    if (isExpanded) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isExpanded, content, imageUrl])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!content.trim()) {
      toast({
        title: "Erro",
        description: "Por favor, escreva algo antes de publicar",
        variant: "destructive"
      })
      return
    }

    // Validação específica por tipo
    if (postType === 'image' && !imageUrl) {
      toast({
        title: "Erro",
        description: "Por favor, selecione uma imagem",
        variant: "destructive"
      })
      return
    }

    setIsSubmitting(true)
    
    try {
      await createPost({
        content: content.trim(),
        image_url: postType === 'image' ? imageUrl : undefined,
        post_type: 'post'
      })

      toast({
        title: "Sucesso",
        description: "Post criado com sucesso!"
      })

      // Limpar formulário e fechar
      setContent("")
      setImageUrl("")
      setPostType('text')
      setIsExpanded(false)
      
      // Atualizar a lista de posts
      refetch()
    } catch (error) {
      console.error('Erro ao criar post:', error)
      toast({
        title: "Erro",
        description: "Não foi possível criar o post",
        variant: "destructive"
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleImageUpload = (url: string) => {
    setImageUrl(url)
  }

  const handlePostTypeChange = (type: 'text' | 'image') => {
    setPostType(type)
    // Limpar URLs quando mudar o tipo
    setImageUrl("")
  }

  const handleExpand = () => {
    setIsExpanded(true)
  }

  const handleCollapse = () => {
    // Só fecha se não há conteúdo e não há imagem
    if (!content.trim() && !imageUrl) {
      setIsExpanded(false)
    }
  }

  const handleForceCollapse = () => {
    setIsExpanded(false)
  }

  const getDisplayName = (profile: Profile) => {
    return profile.account_type === 'company' ? profile.company_name : profile.full_name
  }

  return (
    <Card ref={cardRef} className="bg-gray-900 border-gray-800 mb-6">
      <CardContent className={isExpanded ? "p-6" : "p-4"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* User Info */}
          <div className="flex items-center gap-3">
            <Avatar className="w-10 h-10">
              <AvatarImage src={profile.avatar_url || "/placeholder.svg"} />
              <AvatarFallback className="bg-purple-600 text-white">
                {getDisplayName(profile)?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              {isExpanded ? (
                <div>
                  <h3 className="text-white font-medium">{getDisplayName(profile) || "Usuário"}</h3>
                  <p className="text-gray-400 text-sm">
                    {profile.account_type === 'company' ? 'Empresa' : 'Profissional'}
                  </p>
                </div>
              ) : (
                <input
                  type="text"
                  placeholder="O que você está pensando?"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  onClick={handleExpand}
                  className="w-full bg-transparent text-white placeholder-gray-400 text-lg focus:outline-none cursor-pointer"
                  readOnly={!isExpanded}
                />
              )}
            </div>
          </div>

          {/* Expanded Content */}
          {isExpanded && (
            <>
              {/* Post Type Selector */}
              <div className="space-y-3">
                <label className="text-sm text-gray-400">Tipo de Post</label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant={postType === 'text' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handlePostTypeChange('text')}
                    className={`flex items-center gap-2 ${
                      postType === 'text' 
                        ? 'bg-purple-600 hover:bg-purple-700 text-white' 
                        : 'border-gray-700 text-gray-400 hover:text-white'
                    }`}
                  >
                    <Type className="w-4 h-4" />
                    Texto
                  </Button>
                  <Button
                    type="button"
                    variant={postType === 'image' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handlePostTypeChange('image')}
                    className={`flex items-center gap-2 ${
                      postType === 'image' 
                        ? 'bg-purple-600 hover:bg-purple-700 text-white' 
                        : 'border-gray-700 text-gray-400 hover:text-white'
                    }`}
                  >
                    <Image className="w-4 h-4" />
                    Imagem
                  </Button>
                </div>
              </div>

              {/* Content */}
              <Textarea
                placeholder={
                  postType === 'text' 
                    ? "O que você está pensando?" 
                    : "Descreva sua imagem..."
                }
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[120px] bg-gray-800 border-gray-700 text-white placeholder-gray-400 resize-none"
                maxLength={2000}
                autoFocus
              />

              {/* Media Upload - Conditional based on post type */}
              {postType === 'image' && (
                <div className="space-y-2">
                  <ImageUpload
                    currentImageUrl={imageUrl}
                    onImageUpload={handleImageUpload}
                    type="post"
                  />
                </div>
              )}

              {/* Character Count */}
              <div className="text-right text-sm text-gray-400">
                {content.length}/2000
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleForceCollapse}
                  className="border-gray-700 text-gray-400 hover:text-white"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting || !content.trim()}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  {isSubmitting ? (
                    "Publicando..."
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Publicar
                    </>
                  )}
                </Button>
              </div>
            </>
          )}

          {/* Compact Actions */}
          {!isExpanded && (
            <div className="flex items-center justify-between pt-3 border-t border-gray-800">
              <div className="flex items-center gap-4">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-gray-400 hover:text-purple-400 flex items-center gap-2"
                  onClick={handleExpand}
                >
                  <Type className="w-5 h-5" />
                  Texto
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-gray-400 hover:text-purple-400 flex items-center gap-2"
                  onClick={handleExpand}
                >
                  <Image className="w-5 h-5" />
                  Imagem
                </Button>
              </div>
              
              <Button
                type="submit"
                disabled={isSubmitting || !content.trim()}
                className="bg-purple-600 hover:bg-purple-700 text-white px-6"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Publicando...
                  </>
                ) : (
                  'Publicar'
                )}
              </Button>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  )
}
