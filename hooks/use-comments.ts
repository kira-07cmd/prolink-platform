"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { eventManager, EVENTS } from "@/lib/events"

interface Comment {
  id: string
  content: string
  created_at: string
  author_id: string
  post_id: string
  profiles: {
    id: string
    full_name: string
    company_name: string
    account_type: string
    avatar_url: string
  }
}

interface UseCommentsProps {
  postId: string
  userId: string
}

export function useComments({ postId, userId }: UseCommentsProps) {
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const supabase = createClient()

  // Buscar comentários
  const fetchComments = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from("comments")
        .select(`
          *,
          profiles!comments_author_id_fkey (
            id,
            full_name,
            company_name,
            account_type,
            avatar_url
          )
        `)
        .eq("post_id", postId)
        .order("created_at", { ascending: true })

      if (error) {
        console.error("Erro ao buscar comentários:", error)
        return
      }

      setComments(data || [])
    } catch (error) {
      console.error("Erro ao buscar comentários:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (postId) {
      fetchComments()
    }
  }, [postId])

  const addComment = async (content: string) => {
    if (!content.trim() || submitting) {
      throw new Error("Comentário vazio ou já está sendo enviado")
    }

    setSubmitting(true)
    try {
      const { data, error } = await supabase
        .from("comments")
        .insert({
          post_id: postId,
          author_id: userId,
          content: content.trim()
        })
        .select(`
          *,
          profiles!comments_author_id_fkey (
            id,
            full_name,
            company_name,
            account_type,
            avatar_url
          )
        `)
        .single()

      if (error) {
        console.error("Erro ao adicionar comentário:", error)
        throw error
      }

      setComments(prev => [...prev, data])
      
      // Emitir evento para notificar outros componentes
      eventManager.emit(EVENTS.COMMENT_ADDED, { comment: data, postId })
    } catch (error) {
      console.error("Erro ao adicionar comentário:", error)
      throw error
    } finally {
      setSubmitting(false)
    }
  }

  const deleteComment = async (commentId: string) => {
    try {
      const { error } = await supabase
        .from("comments")
        .delete()
        .eq("id", commentId)
        .eq("author_id", userId) // Só permite deletar próprios comentários

      if (error) {
        console.error("Erro ao deletar comentário:", error)
        throw error
      }

      setComments(prev => prev.filter(comment => comment.id !== commentId))
      
      // Emitir evento para notificar outros componentes
      eventManager.emit(EVENTS.COMMENT_DELETED, { commentId, postId })
    } catch (error) {
      console.error("Erro ao deletar comentário:", error)
      throw error
    }
  }

  return {
    comments,
    loading,
    submitting,
    addComment,
    deleteComment,
    refetch: fetchComments
  }
}
