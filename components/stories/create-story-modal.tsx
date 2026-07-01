"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useStories } from "@/hooks/use-stories"
import { Profile } from "@/lib/types"
import { Image, X, Send } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { ImageUpload } from "@/components/ui/image-upload"

interface CreateStoryModalProps {
  isOpen: boolean
  onClose: () => void
  profile: Profile
  userId: string
}

export function CreateStoryModal({ isOpen, onClose, profile, userId }: CreateStoryModalProps) {
  const [content, setContent] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isEditorOpen, setIsEditorOpen] = useState(false)
  
  const { createStory, refetch } = useStories(userId)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!content.trim() && !imageUrl.trim()) {
      toast({
        title: "Erro",
        description: "Adicione uma imagem ou texto para criar o story",
        variant: "destructive"
      })
      return
    }

    setIsSubmitting(true)
    
    try {
      await createStory({
        content: content.trim() || "",
        image_url: imageUrl.trim() || ""
      })
      
      // Limpar formulário após sucesso
      setContent("")
      setImageUrl("")
      onClose()
      
      // Atualizar a lista de stories
      refetch()
      
      toast({
        title: "Sucesso",
        description: "Story criado com sucesso!"
      })
    } catch (error) {
      console.error('Erro ao criar story:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    // Não fechar se o editor estiver aberto
    if (isEditorOpen) {
      return
    }
    setContent("")
    setImageUrl("")
    onClose()
  }

  const handleImageUpload = (url: string) => {
    setImageUrl(url)
  }

  const handleEditorOpen = (isOpen: boolean) => {
    setIsEditorOpen(isOpen)
  }

  const getDisplayName = (profile: Profile) => {
    return profile.account_type === 'company' ? profile.company_name : profile.full_name
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className={`bg-gray-900 border-gray-800 ${isEditorOpen ? 'max-w-5xl' : 'max-w-md'}`}>
        <DialogHeader>
          <DialogTitle className="text-white text-lg">Criar Story</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Header do usuário */}
          <div className="flex items-center gap-3 pb-4 border-b border-gray-800">
            <Avatar className="w-10 h-10">
              <AvatarImage src={profile.avatar_url || "/placeholder.svg"} />
              <AvatarFallback className="bg-purple-600 text-white">
                {getDisplayName(profile)?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-white font-medium">{getDisplayName(profile) || 'Usuário'}</h3>
              <p className="text-gray-400 text-sm">Story expira em 24 horas</p>
            </div>
          </div>

          {/* Input de texto */}
          <div className="space-y-2">
            <label className="text-gray-300 text-sm font-medium">Texto (opcional)</label>
            <Textarea
              placeholder="Adicione uma legenda ao seu story..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="bg-gray-800 border-gray-700 text-white placeholder-gray-400 min-h-[100px] resize-none"
              maxLength={500}
            />
            <div className="text-right text-gray-400 text-xs">
              {content.length}/500
            </div>
          </div>

          {/* Input de imagem */}
          <div className="space-y-2">
            <ImageUpload 
              currentImageUrl={imageUrl} 
              onImageUpload={handleImageUpload} 
              type="post"
              onEditorOpen={handleEditorOpen}
            />
          </div>


          {/* Botões de ação */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-800">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || (!content.trim() && !imageUrl.trim())}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Criando...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Criar Story
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
