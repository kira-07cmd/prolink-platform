"use client"

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Connection, CreateConnectionData, UpdateConnectionData } from '@/lib/types'
import { useToast } from '@/hooks/use-toast'

export function useConnections(userId?: string) {
  const [connections, setConnections] = useState<Connection[]>([])
  const [followers, setFollowers] = useState<Connection[]>([])
  const [following, setFollowing] = useState<Connection[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const supabase = createClient()
  const { toast } = useToast()

  // Buscar conexões do usuário
  const fetchConnections = async () => {
    if (!userId) return
    
    setLoading(true)
    setError(null)
    
    try {
      console.log('Buscando conexões para usuário:', userId)
      
      // Buscar seguidores
      const { data: followersData, error: followersError } = await supabase
        .from('connections')
        .select(`
          *,
          follower:profiles!connections_follower_id_fkey(*)
        `)
        .eq('following_id', userId)

      if (followersError) {
        console.error('Erro ao buscar seguidores:', followersError)
        throw followersError
      }

      // Buscar seguindo
      const { data: followingData, error: followingError } = await supabase
        .from('connections')
        .select(`
          *,
          following:profiles!connections_following_id_fkey(*)
        `)
        .eq('follower_id', userId)

      if (followingError) {
        console.error('Erro ao buscar seguindo:', followingError)
        throw followingError
      }

      console.log('Conexões encontradas:', { 
        followers: followersData?.length || 0, 
        following: followingData?.length || 0 
      })

      setFollowers(followersData || [])
      setFollowing(followingData || [])
      setConnections([...(followersData || []), ...(followingData || [])])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar conexões')
      console.error('Erro ao buscar conexões:', err)
      toast({
        title: "Erro",
        description: "Não foi possível carregar as conexões",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  // Seguir usuário
  const followUser = async (data: CreateConnectionData) => {
    setLoading(true)
    setError(null)
    
    try {
      console.log('Seguindo usuário:', { userId, followingId: data.following_id })
      
      // Verificar se já existe uma conexão (incluindo bloqueadas)
      const { data: existingConnection } = await supabase
        .from('connections')
        .select('*')
        .eq('follower_id', userId)
        .eq('following_id', data.following_id)
        .single()

      let connection

      if (existingConnection) {
        // Se já existe conexão (mesmo que bloqueada), atualizar para pending
        const { data: updatedConnection, error } = await supabase
          .from('connections')
          .update({ status: 'pending' })
          .eq('id', existingConnection.id)
          .select()
          .single()

        if (error) {
          console.error('Erro ao atualizar conexão:', error)
          throw error
        }

        connection = updatedConnection
        console.log('Conexão atualizada:', connection)
      } else {
        // Se não existe conexão, criar nova
        const { data: newConnection, error } = await supabase
          .from('connections')
          .insert({
            follower_id: userId,
            following_id: data.following_id,
            status: 'pending'
          })
          .select()
          .single()

        if (error) {
          console.error('Erro ao inserir conexão:', error)
          throw error
        }

        connection = newConnection
        console.log('Conexão criada:', connection)
      }

      toast({
        title: "Sucesso",
        description: "Solicitação de conexão enviada!"
      })

      // Recarregar conexões
      await fetchConnections()
      
      return connection
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao seguir usuário'
      console.error('Erro ao seguir usuário:', err)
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

  // Deixar de seguir usuário
  const unfollowUser = async (followingId: string) => {
    setLoading(true)
    setError(null)
    
    try {
      const { error } = await supabase
        .from('connections')
        .delete()
        .eq('follower_id', userId)
        .eq('following_id', followingId)

      if (error) throw error

      toast({
        title: "Sucesso",
        description: "Você deixou de seguir este usuário"
      })

      // Recarregar conexões
      await fetchConnections()
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao deixar de seguir'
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

  // Aceitar/rejeitar conexão
  const updateConnection = async (connectionId: string, data: UpdateConnectionData) => {
    setLoading(true)
    setError(null)
    
    try {
      const { error } = await supabase
        .from('connections')
        .update({ status: data.status })
        .eq('id', connectionId)

      if (error) throw error

      toast({
        title: "Sucesso",
        description: data.status === 'accepted' 
          ? "Conexão aceita!" 
          : "Conexão rejeitada"
      })

      // Recarregar conexões
      await fetchConnections()
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao atualizar conexão'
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

  // Verificar se está seguindo um usuário
  const isFollowing = (targetUserId: string): boolean => {
    return following.some(conn => 
      conn.following_id === targetUserId && conn.status === 'accepted'
    )
  }

  // Verificar se tem conexão pendente
  const hasPendingConnection = (targetUserId: string): boolean => {
    return following.some(conn => 
      conn.following_id === targetUserId && conn.status === 'pending'
    )
  }

  // Verificar se já tem qualquer tipo de conexão (pendente ou aceita)
  const hasAnyConnection = (targetUserId: string): boolean => {
    return following.some(conn => conn.following_id === targetUserId)
  }

  useEffect(() => {
    if (userId) {
      fetchConnections()
    }
  }, [userId])

  return {
    connections,
    followers,
    following,
    loading,
    error,
    followUser,
    unfollowUser,
    updateConnection,
    isFollowing,
    hasPendingConnection,
    hasAnyConnection,
    refetch: fetchConnections
  }
}
