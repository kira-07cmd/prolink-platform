"use client"

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Story, CreateStoryData } from '@/lib/types'
import { useToast } from '@/hooks/use-toast'
import { eventManager, EVENTS } from '@/lib/events'

export function useStories(userId?: string) {
  const [stories, setStories] = useState<Story[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const supabase = createClient()
  const { toast } = useToast()

  // Buscar stories recentes (últimas 24 horas)
  const fetchStories = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const { data, error } = await supabase
        .from('stories')
        .select(`
          *,
          author:profiles(*)
        `)
        .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        .order('created_at', { ascending: false })
        .limit(20)

      if (error) throw error

      setStories(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar stories')
      toast({
        title: "Erro",
        description: "Não foi possível carregar os stories",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  // Criar novo story
  const createStory = async (data: CreateStoryData) => {
    if (!userId) {
      toast({
        title: "Erro",
        description: "Você precisa estar logado para criar um story",
        variant: "destructive"
      })
      return
    }

    setLoading(true)
    setError(null)
    
    try {
      // Definir expiração para 24 horas
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()

      const { data: story, error } = await supabase
        .from('stories')
        .insert({
          author_id: userId,
          content: data.content,
          image_url: data.image_url,
          expires_at: expiresAt
        })
        .select(`
          *,
          author:profiles(*)
        `)
        .single()

      if (error) throw error

      toast({
        title: "Sucesso",
        description: "Story criado com sucesso!"
      })

      // Adicionar o novo story ao início da lista
      setStories(prev => [story, ...prev])
      
      // Emitir evento para notificar outros componentes
      eventManager.emit(EVENTS.STORY_CREATED, story)
      
      return story
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao criar story'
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

  // Deletar story
  const deleteStory = async (storyId: string) => {
    if (!userId) {
      toast({
        title: "Erro",
        description: "Você precisa estar logado para deletar stories",
        variant: "destructive"
      })
      return
    }

    setLoading(true)
    setError(null)
    
    try {
      const { error } = await supabase
        .from('stories')
        .delete()
        .eq('id', storyId)
        .eq('author_id', userId) // Garantir que só pode deletar próprios stories

      if (error) throw error

      toast({
        title: "Sucesso",
        description: "Story deletado com sucesso"
      })

      // Remover story da lista local
      setStories(prev => prev.filter(story => story.id !== storyId))
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao deletar story'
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

  // Buscar stories de um usuário específico
  const fetchUserStories = async (authorId: string): Promise<Story[]> => {
    try {
      const { data, error } = await supabase
        .from('stories')
        .select(`
          *,
          author:profiles(*)
        `)
        .eq('author_id', authorId)
        .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        .order('created_at', { ascending: false })

      if (error) throw error

      return data || []
    } catch (err) {
      console.error('Erro ao buscar stories do usuário:', err)
      return []
    }
  }

  // Verificar se o usuário tem stories ativos
  const hasActiveStories = async (authorId: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase
        .from('stories')
        .select('id')
        .eq('author_id', authorId)
        .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        .limit(1)

      if (error) throw error

      return (data?.length || 0) > 0
    } catch (err) {
      console.error('Erro ao verificar stories ativos:', err)
      return false
    }
  }

  useEffect(() => {
    fetchStories()
  }, [])

  // Escutar eventos de stories criados em outros componentes
  useEffect(() => {
    const handleStoryCreated = (newStory: Story) => {
      // Verificar se o story já existe na lista para evitar duplicatas
      setStories(prev => {
        const exists = prev.some(s => s.id === newStory.id)
        if (!exists) {
          return [newStory, ...prev]
        }
        return prev
      })
    }

    eventManager.on(EVENTS.STORY_CREATED, handleStoryCreated)

    return () => {
      eventManager.off(EVENTS.STORY_CREATED, handleStoryCreated)
    }
  }, [])

  return {
    stories,
    loading,
    error,
    createStory,
    deleteStory,
    fetchUserStories,
    hasActiveStories,
    refetch: fetchStories
  }
}
