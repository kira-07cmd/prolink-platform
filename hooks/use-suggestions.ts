"use client"

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Profile } from '@/lib/types'
import { useToast } from '@/hooks/use-toast'

export function useSuggestions(userId?: string) {
  const [suggestions, setSuggestions] = useState<Profile[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const supabase = createClient()
  const { toast } = useToast()

  // Buscar sugestões de usuários para seguir
  const fetchSuggestions = async () => {
    if (!userId) return
    
    setLoading(true)
    setError(null)
    
    try {
      // Usar função RPC que já filtra por email confirmado
      const { data, error } = await supabase
        .rpc('get_suggestions_with_confirmed_email', {
          user_id: userId,
          limit_count: 10
        })

      if (error) throw error

      setSuggestions(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar sugestões')
      toast({
        title: "Erro",
        description: "Não foi possível carregar as sugestões",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  // Buscar usuários por nome ou empresa
  const searchUsers = async (query: string) => {
    if (!query.trim()) {
      setSuggestions([])
      return
    }
    
    setLoading(true)
    setError(null)
    
    try {
      // Usar função RPC para busca com email confirmado
      const { data, error } = await supabase
        .rpc('search_users_for_chat', {
          search_term: query,
          current_user_id: userId || '',
          limit_count: 10
        })

      if (error) throw error

      setSuggestions(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar usuários')
      toast({
        title: "Erro",
        description: "Não foi possível buscar usuários",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  // Buscar usuários com interesses similares
  const fetchSimilarUsers = async () => {
    if (!userId) return
    
    setLoading(true)
    setError(null)
    
    try {
      // Primeiro, buscar os interesses do usuário atual
      const { data: currentUser, error: userError } = await supabase
        .from('profiles')
        .select('interests')
        .eq('id', userId)
        .single()

      if (userError) throw userError

      if (!currentUser?.interests?.length) {
        // Se não tem interesses, buscar sugestões aleatórias
        await fetchSuggestions()
        return
      }

      // Usar função RPC para buscar usuários similares com email confirmado
      const { data, error } = await supabase
        .rpc('get_similar_users_with_confirmed_email', {
          user_id: userId,
          user_interests: currentUser.interests,
          limit_count: 10
        })

      if (error) throw error

      setSuggestions(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar usuários similares')
      toast({
        title: "Erro",
        description: "Não foi possível buscar usuários similares",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (userId) {
      fetchSuggestions()
    }
  }, [userId])

  return {
    suggestions,
    loading,
    error,
    fetchSuggestions,
    searchUsers,
    fetchSimilarUsers,
    refetch: fetchSuggestions
  }
}
