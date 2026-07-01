"use client"

import { useState, useEffect } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { createClient } from "@/lib/supabase/client"

interface LikesSectionProps {
  postId: string
}

interface Like {
  id: string
  user_id: string
  created_at: string
  profiles?: {
    id: string
    full_name?: string
    company_name?: string
    account_type: string
    avatar_url?: string
  }
}

export function LikesSection({ postId }: LikesSectionProps) {
  const [likes, setLikes] = useState<Like[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const fetchLikes = async () => {
      try {
        const { data, error } = await supabase
          .from("likes")
          .select(`
            *,
            profiles:profiles!likes_user_id_fkey (
              id,
              full_name,
              company_name,
              account_type,
              avatar_url
            )
          `)
          .eq("post_id", postId)
          .order("created_at", { ascending: false })

        if (error) {
          console.warn("Erro ao buscar curtidas:", error)
          setLikes([])
          return
        }

        setLikes(data || [])
      } catch (error) {
        console.warn("Erro ao buscar curtidas:", error)
        setLikes([])
      } finally {
        setLoading(false)
      }
    }

    fetchLikes()
  }, [postId])

  const displayName = (profile: any) => {
    return profile?.account_type === "company" 
      ? profile.company_name 
      : profile?.full_name
  }

  if (loading) {
    return (
      <div className="text-center text-gray-400 py-4">
        Carregando curtidas...
      </div>
    )
  }

  if (likes.length === 0) {
    return (
      <div className="text-center text-gray-400 py-4">
        Nenhuma curtida ainda
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {likes.map((like) => {
        const name = displayName(like.profiles)

        return (
          <div key={like.id} className="flex items-center gap-3">
            <Avatar className="w-10 h-10">
              <AvatarImage src={like.profiles?.avatar_url || "/placeholder.svg"} />
              <AvatarFallback className="bg-purple-600 text-white">
                {name?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1">
              <p className="text-white text-sm font-medium">{name}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

