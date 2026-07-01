"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Camera, Upload, X, Edit3 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { createClient } from "@/lib/supabase/client"
import { AdvancedImageEditor } from "./advanced-image-editor"
import { InstagramCropEditor } from "./instagram-crop-editor"

interface ImageUploadProps {
  currentImageUrl?: string
  onImageUpload: (imageUrl: string) => void
  type: 'avatar' | 'banner' | 'post'
  disabled?: boolean
  iconOnly?: boolean
  onEditorOpen?: (isOpen: boolean) => void
}

export function ImageUpload({ currentImageUrl, onImageUpload, type, disabled, iconOnly = false, onEditorOpen }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [showEditor, setShowEditor] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()
  const supabase = createClient()

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validar tipo de arquivo
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Erro",
        description: "Por favor, selecione apenas arquivos de imagem",
        variant: "destructive"
      })
      return
    }

    // Validar tamanho (máximo 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Erro",
        description: "A imagem deve ter no máximo 5MB",
        variant: "destructive"
      })
      return
    }

    // Armazenar arquivo e mostrar editor avançado
    setSelectedFile(file)
    setShowEditor(true)
    onEditorOpen?.(true)
  }

  const uploadImage = async (file: File) => {
    setUploading(true)
    
    try {
      // Obter usuário atual
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      if (userError || !user) {
        throw new Error('Usuário não autenticado')
      }

      // Gerar nome único para o arquivo
      const fileExt = file.name.split('.').pop()
      const fileName = `${type}_${Date.now()}.${fileExt}`
      const filePath = `${user.id}/${fileName}`

      // Upload para Supabase Storage
      const { data, error: uploadError } = await supabase.storage
        .from('profile-images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        })

      if (uploadError) {
        throw uploadError
      }

      // Obter URL pública da imagem
      const { data: { publicUrl } } = supabase.storage
        .from('profile-images')
        .getPublicUrl(filePath)

      onImageUpload(publicUrl)
      
      toast({
        title: "Sucesso",
        description: `${type === 'avatar' ? 'Foto do perfil' : type === 'banner' ? 'Foto da capa' : 'Imagem do post'} atualizada com sucesso!`
      })
      
    } catch (error) {
      console.error('Erro no upload:', error)
      toast({
        title: "Erro",
        description: "Não foi possível fazer o upload da imagem. Tente novamente.",
        variant: "destructive"
      })
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleClick = () => {
    if (!disabled && !uploading) {
      fileInputRef.current?.click()
    }
  }


  const handleEditorSave = async (editedImageUrl: string) => {
    try {
      // Converter URL do blob para File
      const response = await fetch(editedImageUrl)
      const blob = await response.blob()
      const file = new File([blob], selectedFile?.name || 'edited-image.jpg', { type: blob.type })
      
      // Fazer upload da imagem editada ANTES de fechar o editor
      await uploadImage(file)
      
      // Fechar editor apenas após sucesso do upload
      setShowEditor(false)
      onEditorOpen?.(false)
      
      // Limpar estados
      setSelectedFile(null)
      URL.revokeObjectURL(editedImageUrl)
    } catch (error) {
      console.error('Erro ao salvar imagem editada:', error)
      // Não fechar o editor se houver erro
    }
  }

  const handleEditorCancel = () => {
    setShowEditor(false)
    onEditorOpen?.(false)
    setSelectedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
        disabled={disabled || uploading}
      />
      
      <Button
        type="button"
        variant="ghost"
        size={iconOnly ? "icon" : "sm"}
        onClick={handleClick}
        disabled={disabled || uploading}
        className={`relative ${iconOnly ? 'w-8 h-8 rounded-full bg-gray-800 hover:bg-gray-700' : ''}`}
      >
        {uploading ? (
          iconOnly ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
              Enviando...
            </>
          )
        ) : (
          iconOnly ? (
            <Edit3 className="w-4 h-4 text-white" />
          ) : (
            <>
              <Edit3 className="w-4 h-4 mr-2" />
              {type === 'avatar' ? 'Editar foto' : type === 'banner' ? 'Editar capa' : 'Adicionar imagem'}
            </>
          )
        )}
      </Button>
      
      {/* Editor de Imagem - Instagram Style para posts, Avançado para outros */}
      {showEditor && selectedFile && (
        type === 'post' ? (
          <InstagramCropEditor
            imageUrl={URL.createObjectURL(selectedFile)}
            onSave={handleEditorSave}
            onCancel={handleEditorCancel}
          />
        ) : (
          <AdvancedImageEditor
            imageUrl={URL.createObjectURL(selectedFile)}
            onSave={handleEditorSave}
            onCancel={handleEditorCancel}
            type={type}
          />
        )
      )}
    </>
  )
}
