"use client"

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Post } from '@/lib/types'
import { useToast } from '@/hooks/use-toast'

export function useJobPosts() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const supabase = createClient()
  const { toast } = useToast()

  // Buscar posts de vaga
  const fetchJobPosts = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          author:profiles(*),
          likes(user_id)
        `)
        .eq('is_job_post', true)
        .order('created_at', { ascending: false })
        .limit(50)

      if (error) throw error

      // Processar posts para incluir informação de like do usuário atual
      const processedPosts = data?.map(post => ({
        ...post,
        is_liked: false // Não precisamos verificar likes para posts de vaga
      })) || []

      setPosts(processedPosts)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar posts de vaga')
      toast({
        title: "Erro",
        description: "Não foi possível carregar os posts de vaga",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchJobPosts()
  }, [])

  return {
    posts,
    loading,
    error,
    refetch: fetchJobPosts
  }
}
