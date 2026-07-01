"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"

interface UseLikesProps {
  postId: string
  userId: string
  initialLikesCount?: number
}

export function useLikes({ postId, userId, initialLikesCount = 0 }: UseLikesProps) {
  const [isLiked, setIsLiked] = useState(false)
  const [likesCount, setLikesCount] = useState(initialLikesCount)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    setLikesCount(initialLikesCount)
  }, [initialLikesCount])

  // Verificar se o usuário já curtiu o post
  useEffect(() => {
    const checkLikeStatus = async () => {
      try {
        const { data: like, error } = await supabase
          .from("likes")
          .select("*")
          .eq("post_id", postId)
          .eq("user_id", userId)
          .single()

        if (error && error.code !== "PGRST116") {
          console.error("Erro ao verificar like:", error)
          return
        }

        setIsLiked(!!like)
      } catch (error) {
        console.error("Erro ao verificar like:", error)
      }
    }

    if (userId && postId) {
      checkLikeStatus()
    }
  }, [postId, userId])

  // Buscar contagem de likes
  useEffect(() => {
    const fetchLikesCount = async () => {
      try {
        const { count, error } = await supabase
          .from("likes")
          .select("*", { count: "exact", head: true })
          .eq("post_id", postId)

        if (error) {
          console.error("Erro ao buscar contagem de likes:", error)
          return
        }

        setLikesCount(count || 0)
      } catch (error) {
        console.error("Erro ao buscar contagem de likes:", error)
      }
    }

    if (postId) {
      fetchLikesCount()
    }
  }, [postId])

  const toggleLike = async () => {
    if (loading) return

    setLoading(true)
    try {
      if (isLiked) {
        // Remover like
        const { error } = await supabase
          .from("likes")
          .delete()
          .eq("post_id", postId)
          .eq("user_id", userId)

        if (error) {
          console.error("Erro ao remover like:", error)
          return
        }

        setIsLiked(false)
        setLikesCount(prev => Math.max(0, prev - 1))
      } else {
        // Adicionar like
        const { error } = await supabase
          .from("likes")
          .insert({
            post_id: postId,
            user_id: userId
          })

        if (error) {
          console.error("Erro ao adicionar like:", error)
          return
        }

        setIsLiked(true)
        setLikesCount(prev => prev + 1)
      }
    } catch (error) {
      console.error("Erro ao alternar like:", error)
    } finally {
      setLoading(false)
    }
  }

  return {
    isLiked,
    likesCount,
    loading,
    toggleLike
  }
}
