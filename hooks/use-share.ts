"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"

interface UseShareProps {
  postId: string
  userId: string
  initialSharesCount?: number
}

export function useShare({ postId, userId, initialSharesCount = 0 }: UseShareProps) {
  const [sharesCount, setSharesCount] = useState(initialSharesCount)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    setSharesCount(initialSharesCount)
  }, [initialSharesCount])

  const sharePost = async () => {
    if (loading) return

    setLoading(true)
    try {
      // Incrementar contador de compartilhamentos no post
      const { error: updateError } = await supabase
        .from("posts")
        .update({ 
          shares_count: sharesCount + 1 
        })
        .eq("id", postId)

      if (updateError) {
        console.error("Erro ao atualizar contador de compartilhamentos:", updateError)
        return
      }

      setSharesCount(prev => prev + 1)

      // Copiar link para clipboard
      const postUrl = `${window.location.origin}/post/${postId}`
      await navigator.clipboard.writeText(postUrl)

      // Mostrar notificação de sucesso (você pode usar um toast aqui)
      console.log("Link copiado para a área de transferência!")
      
    } catch (error) {
      console.error("Erro ao compartilhar post:", error)
    } finally {
      setLoading(false)
    }
  }

  const shareToSocialMedia = async (platform: 'twitter' | 'facebook' | 'linkedin') => {
    const postUrl = `${window.location.origin}/post/${postId}`
    const text = "Confira este post no ProLink Social!"
    
    let shareUrl = ""
    
    switch (platform) {
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(postUrl)}`
        break
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(postUrl)}`
        break
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(postUrl)}`
        break
    }

    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=400')
    }
  }

  return {
    sharesCount,
    loading,
    sharePost,
    shareToSocialMedia
  }
}
