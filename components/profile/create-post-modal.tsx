"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { usePosts } from "@/hooks/use-posts"
import { Profile } from "@/lib/types"
import { Image, Send, X, Type, FileText } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { createClient } from "@/lib/supabase/client"
import { ImageUpload } from "@/components/ui/image-upload"

interface CreatePostModalProps {
  onClose: () => void
}

export function CreatePostModal({ onClose }: CreatePostModalProps) {
  const [content, setContent] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [postType, setPostType] = useState<'text' | 'image'>('text')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [userId, setUserId] = useState<string | null>(null)
  
  const { createPost } = usePosts(userId || "")
  const { toast } = useToast()
  const supabase = createClient()

  // Buscar dados do usuário
  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setUserId(user.id)
        
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()
        
        setProfile(profile)
      }
    }

    fetchUser()
  }, [])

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


    if (!userId) {
      toast({
        title: "Erro",
        description: "Usuário não encontrado",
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

      // Limpar formulário
      setContent("")
      setImageUrl("")
      setPostType('text')
      onClose()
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

  const displayName = profile?.account_type === "company" ? profile.company_name : profile?.full_name

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl bg-gray-900 border-gray-800">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-white">Criar Post</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-gray-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </Button>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* User Info */}
            <div className="flex items-center gap-3">
              <Avatar className="w-10 h-10">
                <AvatarImage src={profile?.avatar_url || "/placeholder.svg"} />
                <AvatarFallback className="bg-purple-600 text-white">
                  {displayName?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="text-white font-medium">{displayName || "Usuário"}</h3>
                <p className="text-gray-400 text-sm">
                  {profile?.account_type === 'company' ? 'Empresa' : 'Profissional'}
                </p>
              </div>
            </div>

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
                onClick={onClose}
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
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

