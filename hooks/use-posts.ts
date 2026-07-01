"use client"

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Post, CreatePostData, Like } from '@/lib/types'
import { useToast } from '@/hooks/use-toast'
import { eventManager, EVENTS } from '@/lib/events'

export function usePosts(userId?: string) {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const supabase = createClient()
  const { toast } = useToast()

  // Buscar posts do feed
  const fetchPosts = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          author:profiles(*),
          likes(user_id),
          comments(id)
        `)
        .order('created_at', { ascending: false })
        .limit(20)

      if (error) throw error

      // Processar posts para incluir informação de like do usuário atual e contagem de comentários
      const processedPosts = data?.map(post => ({
        ...post,
        is_liked: userId ? post.likes?.some((like: Like) => like.user_id === userId) : false,
        comments_count: post.comments?.length || 0
      })) || []

      setPosts(processedPosts)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar posts')
      toast({
        title: "Erro",
        description: "Não foi possível carregar os posts",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  // Criar novo post
  const createPost = async (data: CreatePostData) => {
    console.log('usePosts createPost called with:', data)
    console.log('userId:', userId)
    
    if (!userId) {
      console.log('No userId, showing error toast')
      toast({
        title: "Erro",
        description: "Você precisa estar logado para criar um post",
        variant: "destructive"
      })
      return
    }

    setLoading(true)
    setError(null)
    
    try {
      const insertData = {
        author_id: userId,
        content: data.content,
        image_url: data.image_url,
        post_type: data.post_type || 'post'
        // Temporarily removing is_job_post to test
        // is_job_post: data.is_job_post || false
      }
      
      console.log('Inserting post with data:', insertData)
      
      const { data: post, error } = await supabase
        .from('posts')
        .insert(insertData)
        .select(`
          *,
          author:profiles(*)
        `)
        .single()

      if (error) {
        console.error('Supabase error:', error)
        throw error
      }

      console.log('Post created successfully:', post)

      toast({
        title: "Sucesso",
        description: "Post criado com sucesso!"
      })

      // Adicionar o novo post ao início da lista
      setPosts(prev => [post, ...prev])
      
      // Emitir evento para notificar outros componentes
      eventManager.emit(EVENTS.POST_CREATED, post)
      
      return post
    } catch (err) {
      console.error('Error in createPost:', err)
      const errorMessage = err instanceof Error ? err.message : 'Erro ao criar post'
      setError(errorMessage)
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive"
      })
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Curtir/descurtir post
  const toggleLike = async (postId: string) => {
    if (!userId) {
      toast({
        title: "Erro",
        description: "Você precisa estar logado para curtir posts",
        variant: "destructive"
      })
      return
    }

    // Não usar setLoading aqui para não causar re-render desnecessário
    setError(null)
    
    try {
      // Verificar se já curtiu
      const { data: existingLike, error: checkError } = await supabase
        .from('likes')
        .select('id')
        .eq('post_id', postId)
        .eq('user_id', userId)
        .single()

      if (checkError && checkError.code !== 'PGRST116') {
        throw checkError
      }

      if (existingLike) {
        // Descurtir
        const { error: deleteError } = await supabase
          .from('likes')
          .delete()
          .eq('post_id', postId)
          .eq('user_id', userId)

        if (deleteError) throw deleteError

        // Atualizar estado local
        setPosts(prev => prev.map(post => 
          post.id === postId 
            ? { 
                ...post, 
                likes_count: post.likes_count - 1, 
                is_liked: false 
              }
            : post
        ))
      } else {
        // Curtir
        const { error: insertError } = await supabase
          .from('likes')
          .insert({
            post_id: postId,
            user_id: userId
          })

        if (insertError) throw insertError

        // Atualizar estado local
        setPosts(prev => prev.map(post => 
          post.id === postId 
            ? { 
                ...post, 
                likes_count: post.likes_count + 1, 
                is_liked: true 
              }
            : post
        ))
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao curtir post'
      setError(errorMessage)
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive"
      })
      throw err
    }
  }

  // Deletar post
  const deletePost = async (postId: string) => {
    if (!userId) {
      toast({
        title: "Erro",
        description: "Você precisa estar logado para deletar posts",
        variant: "destructive"
      })
      return
    }

    setLoading(true)
    setError(null)
    
    try {
      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', postId)
        .eq('author_id', userId) // Garantir que só pode deletar próprios posts

      if (error) throw error

      toast({
        title: "Sucesso",
        description: "Post deletado com sucesso"
      })

      // Remover post da lista local
      setPosts(prev => prev.filter(post => post.id !== postId))
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao deletar post'
      setError(errorMessage)
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive"
      })
      throw err
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPosts()
  }, [userId])

  // Escutar eventos de posts criados em outros componentes
  useEffect(() => {
    const handlePostCreated = (newPost: Post) => {
      // Verificar se o post já existe na lista para evitar duplicatas
      setPosts(prev => {
        const exists = prev.some(p => p.id === newPost.id)
        if (!exists) {
          return [newPost, ...prev]
        }
        return prev
      })
    }

    const handleCommentAdded = ({ postId }: { postId: string }) => {
      setPosts(prev => prev.map(post => 
        post.id === postId 
          ? { ...post, comments_count: (post.comments_count || 0) + 1 }
          : post
      ))
    }

    const handleCommentDeleted = ({ postId }: { postId: string }) => {
      setPosts(prev => prev.map(post => 
        post.id === postId 
          ? { ...post, comments_count: Math.max((post.comments_count || 0) - 1, 0) }
          : post
      ))
    }

    eventManager.on(EVENTS.POST_CREATED, handlePostCreated)
    eventManager.on(EVENTS.COMMENT_ADDED, handleCommentAdded)
    eventManager.on(EVENTS.COMMENT_DELETED, handleCommentDeleted)

    return () => {
      eventManager.off(EVENTS.POST_CREATED, handlePostCreated)
      eventManager.off(EVENTS.COMMENT_ADDED, handleCommentAdded)
      eventManager.off(EVENTS.COMMENT_DELETED, handleCommentDeleted)
    }
  }, [])

  return {
    posts,
    loading,
    error,
    createPost,
    toggleLike,
    deletePost,
    refetch: fetchPosts
  }
}
