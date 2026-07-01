"use client"

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useToast } from '@/hooks/use-toast'

export interface Message {
  id: string
  conversation_id: string
  sender_id: string
  content: string
  message_type: 'text' | 'image' | 'file'
  file_url?: string
  is_read: boolean
  read_at?: string
  created_at: string
  sender?: {
    id: string
    full_name?: string
    company_name?: string
    account_type: string
    avatar_url?: string
  }
}

export interface Conversation {
  id: string
  participant_1_id: string
  participant_2_id: string
  last_message_id?: string
  last_message_at?: string
  created_at: string
  updated_at: string
  is_archived?: boolean
  participant_1?: any
  participant_2?: any
  last_message?: Message
  other_participant?: any
  unread_count?: number
}

export interface CreateMessageData {
  conversation_id: string
  content: string
  message_type?: 'text' | 'image' | 'file'
  file_url?: string
}

export function useChat(userId?: string) {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const supabase = createClient()
  const { toast } = useToast()

  // Buscar conversas do usuário
  const fetchConversations = async () => {
    if (!userId) return
    
    setLoading(true)
    setError(null)
    
    try {
      const { data, error } = await supabase
        .from('conversations')
        .select(`
          *,
          participant_1:profiles!conversations_participant_1_id_fkey(*),
          participant_2:profiles!conversations_participant_2_id_fkey(*),
          last_message:messages(*)
        `)
        .or(`participant_1_id.eq.${userId},participant_2_id.eq.${userId}`)
        .order('last_message_at', { ascending: false, nullsFirst: false })

      if (error) throw error

      // Processar conversas para incluir informações do participante e contagem de não lidas
      const processedConversations = await Promise.all(
        (data || []).map(async (conv) => {
          const otherParticipant = conv.participant_1_id === userId 
            ? conv.participant_2 
            : conv.participant_1
          
          // Verificar se a conversa foi excluída pelo usuário atual
          const isParticipant1 = conv.participant_1_id === userId
          const isDeletedByUser = isParticipant1 ? conv.deleted_by_participant_1 : conv.deleted_by_participant_2
          
          // Se foi excluída pelo usuário atual, não incluir na lista
          if (isDeletedByUser) {
            return null
          }
          
          // Buscar contagem de mensagens não lidas
          const { count: unreadCount } = await supabase
            .from('messages')
            .select('*', { count: 'exact', head: true })
            .eq('conversation_id', conv.id)
            .neq('sender_id', userId)
            .eq('is_read', false)
          
          return {
            ...conv,
            other_participant: otherParticipant,
            unread_count: unreadCount || 0
          }
        })
      )

      // Filtrar conversas nulas (excluídas)
      const filteredConversations = processedConversations.filter(conv => conv !== null)

      setConversations(filteredConversations)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar conversas')
      console.error('Erro ao buscar conversas:', err)
    } finally {
      setLoading(false)
    }
  }

  // Buscar mensagens de uma conversa (últimas 20)
  const fetchMessages = async (conversationId: string) => {
    setLoading(true)
    setError(null)
    
    try {
      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          sender:profiles!messages_sender_id_fkey(*)
        `)
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: false })
        .limit(20)

      if (error) throw error
      // Reverter ordem para mostrar as mais antigas primeiro
      setMessages((data || []).reverse())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar mensagens')
      console.error('Erro ao buscar mensagens:', err)
    } finally {
      setLoading(false)
    }
  }

  // Carregar mais mensagens (20 por vez)
  const loadMoreMessages = async (conversationId: string) => {
    if (messages.length === 0) return { hasMore: false }
    
    try {
      const oldestMessage = messages[0]
      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          sender:profiles!messages_sender_id_fkey(*)
        `)
        .eq('conversation_id', conversationId)
        .lt('created_at', oldestMessage.created_at)
        .order('created_at', { ascending: false })
        .limit(20)

      if (error) throw error
      
      if (data && data.length > 0) {
        // Verificar se já existem essas mensagens para evitar duplicatas
        const existingIds = new Set(messages.map(msg => msg.id))
        const newMessages = data.reverse().filter(msg => !existingIds.has(msg.id))
        
        if (newMessages.length > 0) {
          setMessages(prev => [...newMessages, ...prev])
        }
        
        return { hasMore: data.length === 20 }
      }
      
      return { hasMore: false }
    } catch (err) {
      console.error('Erro ao carregar mais mensagens:', err)
      return { hasMore: false }
    }
  }

  // Enviar mensagem
  const sendMessage = async (data: CreateMessageData) => {
    if (!userId) return
    
    setLoading(true)
    setError(null)
    
    try {
      // Inserir mensagem
      const { data: message, error: messageError } = await supabase
        .from('messages')
        .insert({
          conversation_id: data.conversation_id,
          sender_id: userId,
          content: data.content,
          message_type: data.message_type || 'text',
          file_url: data.file_url
        })
        .select(`
          *,
          sender:profiles!messages_sender_id_fkey(*)
        `)
        .single()

      if (messageError) throw messageError

      // Atualizar conversa com última mensagem
      const { error: conversationError } = await supabase
        .from('conversations')
        .update({
          last_message_id: message.id,
          last_message_at: message.created_at,
          updated_at: new Date().toISOString()
        })
        .eq('id', data.conversation_id)

      if (conversationError) {
        console.error('Erro ao atualizar conversa:', conversationError)
      }

      // Adicionar mensagem à lista local
      setMessages(prev => [...prev, message])
      
      // Atualizar conversas
      await fetchConversations()
      
      return message
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao enviar mensagem'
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

  // Criar ou buscar conversa entre dois usuários
  const getOrCreateConversation = async (otherUserId: string) => {
    if (!userId) return null
    
    try {
      console.log('Buscando conversa existente entre:', userId, 'e', otherUserId)
      
      // Verificar se já existe conversa - usar duas queries separadas para maior clareza
      const { data: existingConversation1, error: searchError1 } = await supabase
        .from('conversations')
        .select('*')
        .eq('participant_1_id', userId)
        .eq('participant_2_id', otherUserId)
        .single()

      const { data: existingConversation2, error: searchError2 } = await supabase
        .from('conversations')
        .select('*')
        .eq('participant_1_id', otherUserId)
        .eq('participant_2_id', userId)
        .single()

      // Se encontrou uma conversa existente, verificar se não foi excluída pelo usuário atual
      if (existingConversation1) {
        const isDeletedByUser = existingConversation1.deleted_by_participant_1
        if (!isDeletedByUser) {
          console.log('Conversa existente encontrada (1):', existingConversation1.id)
          return existingConversation1
        } else {
          console.log('Conversa existente foi excluída pelo usuário, criando nova')
        }
      }
      
      if (existingConversation2) {
        const isDeletedByUser = existingConversation2.deleted_by_participant_2
        if (!isDeletedByUser) {
          console.log('Conversa existente encontrada (2):', existingConversation2.id)
          return existingConversation2
        } else {
          console.log('Conversa existente foi excluída pelo usuário, criando nova')
        }
      }

      // Se não encontrou conversa e não é erro de "não encontrado", verificar erros
      if (searchError1 && searchError1.code !== 'PGRST116') {
        throw searchError1
      }
      if (searchError2 && searchError2.code !== 'PGRST116') {
        throw searchError2
      }

      console.log('Criando nova conversa entre:', userId, 'e', otherUserId)

      // Criar nova conversa
      const { data: newConversation, error: createError } = await supabase
        .from('conversations')
        .insert({
          participant_1_id: userId,
          participant_2_id: otherUserId
        })
        .select()
        .single()

      if (createError) {
        console.error('Erro ao criar conversa:', createError)
        throw createError
      }

      console.log('Nova conversa criada:', newConversation.id)
      return newConversation
    } catch (err) {
      console.error('Erro completo ao criar/buscar conversa:', err)
      const errorMessage = err instanceof Error ? err.message : 'Erro ao criar conversa'
      setError(errorMessage)
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive"
      })
      throw err
    }
  }

  // Marcar mensagens como lidas
  const markMessagesAsRead = async (conversationId: string) => {
    if (!userId) return
    
    try {
      const { error } = await supabase
        .from('messages')
        .update({
          is_read: true,
          read_at: new Date().toISOString()
        })
        .eq('conversation_id', conversationId)
        .neq('sender_id', userId)
        .eq('is_read', false)

      if (error) throw error
      
      // Atualizar apenas a contagem de não lidas da conversa específica
      updateConversationUnreadCount(conversationId)
    } catch (err) {
      console.error('Erro ao marcar mensagens como lidas:', err)
    }
  }

  // Configurar real-time para mensagens
  const setupRealtime = (conversationId: string) => {
    const channelName = `messages-${conversationId}-${Date.now()}`
    
    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`
        },
        async (payload) => {
          const newMessage = payload.new as Message
          
          // Verificar se a mensagem não é do usuário atual (para evitar duplicatas)
          if (newMessage.sender_id === userId) {
            return
          }
          
          // Buscar a mensagem completa com sender
          const { data: fullMessage, error } = await supabase
            .from('messages')
            .select(`
              *,
              sender:profiles!messages_sender_id_fkey(*)
            `)
            .eq('id', newMessage.id)
            .single()
          
          if (error) {
            return
          }
          
          setMessages(prev => {
            // Evitar duplicatas
            if (prev.some(msg => msg.id === newMessage.id)) {
              return prev
            }
            return [...prev, fullMessage]
          })
          
          // Atualizar conversas para refletir a nova mensagem na lista
          fetchConversations()
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`
        },
        (payload) => {
          const updatedMessage = payload.new as Message
          
          setMessages(prev => 
            prev.map(msg => 
              msg.id === updatedMessage.id ? { ...msg, ...updatedMessage } : msg
            )
          )
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }

  // Configurar real-time para conversas
  const setupConversationsRealtime = () => {
    if (!userId) return () => {}
    
    const channel = supabase
      .channel(`conversations:${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'conversations',
          // Sem filtro composto aqui; RLS garantirá apenas conversas do usuário
        },
        (payload) => {
          // Recarregar conversas quando houver mudanças
          fetchConversations()
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          // Não usar filtro aqui; RLS restringe às conversas do usuário
        },
        (payload) => {
          // Quando uma nova mensagem é inserida por outro usuário
          const newMessage = payload.new
          if (newMessage && newMessage.conversation_id && newMessage.sender_id !== userId) {
            // Só atualizar se a mensagem não for do usuário atual
            updateConversationUnreadCount(newMessage.conversation_id)
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'messages',
          // Não usar filtro aqui; RLS restringe às conversas do usuário
        },
        (payload) => {
          // Quando uma mensagem é atualizada (marcada como lida)
          const updatedMessage = payload.new
          if (updatedMessage && updatedMessage.conversation_id) {
            // Só atualizar se a mensagem não for do usuário atual
            if (updatedMessage.sender_id !== userId) {
              updateConversationUnreadCount(updatedMessage.conversation_id)
            }
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }

  // Cache para evitar requisições desnecessárias
  const unreadCountCache = useRef<Map<string, { count: number; timestamp: number }>>(new Map())
  const updateTimeouts = useRef<Map<string, NodeJS.Timeout>>(new Map())

  // Atualizar contagem de não lidas para uma conversa específica com debounce
  const updateConversationUnreadCount = async (conversationId: string) => {
    // Limpar timeout anterior se existir
    const existingTimeout = updateTimeouts.current.get(conversationId)
    if (existingTimeout) {
      clearTimeout(existingTimeout)
    }

    // Debounce de 500ms para evitar requisições excessivas
    const timeout = setTimeout(async () => {
      try {
        // Verificar cache (válido por 5 segundos)
        const cached = unreadCountCache.current.get(conversationId)
        const now = Date.now()
        
        if (cached && (now - cached.timestamp) < 5000) {
          // Usar valor do cache
          setConversations(prev => 
            prev.map(conv => 
              conv.id === conversationId 
                ? { ...conv, unread_count: cached.count }
                : conv
            )
          )
          return
        }

        const { count: unreadCount } = await supabase
          .from('messages')
          .select('*', { count: 'exact', head: true })
          .eq('conversation_id', conversationId)
          .neq('sender_id', userId)
          .eq('is_read', false)

        const count = unreadCount || 0

        // Atualizar cache
        unreadCountCache.current.set(conversationId, { count, timestamp: now })

        // Atualizar apenas a conversa específica na lista
        setConversations(prev => 
          prev.map(conv => 
            conv.id === conversationId 
              ? { ...conv, unread_count: count }
              : conv
          )
        )
      } catch (error) {
        console.error('Erro ao atualizar contagem de não lidas:', error)
      } finally {
        updateTimeouts.current.delete(conversationId)
      }
    }, 500)

    updateTimeouts.current.set(conversationId, timeout)
  }

  // Arquivar conversa
  const archiveConversation = async (conversationId: string) => {
    try {
      const { error } = await supabase
        .from('conversations')
        .update({ is_archived: true })
        .eq('id', conversationId)

      if (error) throw error

      // Atualizar lista de conversas
      fetchConversations()
    } catch (err) {
      console.error('Erro ao arquivar conversa:', err)
    }
  }

  // Desarquivar conversa
  const unarchiveConversation = async (conversationId: string) => {
    try {
      const { error } = await supabase
        .from('conversations')
        .update({ is_archived: false })
        .eq('id', conversationId)

      if (error) throw error

      // Atualizar lista de conversas
      fetchConversations()
    } catch (err) {
      console.error('Erro ao desarquivar conversa:', err)
    }
  }

  // Excluir conversa (apenas para o usuário atual)
  const deleteConversation = async (conversationId: string) => {
    try {
      console.log('🗑️ Iniciando exclusão da conversa para o usuário:', conversationId)
      
      // Buscar a conversa para verificar os participantes
      const { data: conversation, error: fetchError } = await supabase
        .from('conversations')
        .select('participant_1_id, participant_2_id')
        .eq('id', conversationId)
        .single()

      if (fetchError) {
        console.error('❌ Erro ao buscar conversa:', fetchError)
        throw fetchError
      }

      // Determinar qual campo usar para marcar como excluída
      const isParticipant1 = conversation.participant_1_id === userId
      const updateField = isParticipant1 ? 'deleted_by_participant_1' : 'deleted_by_participant_2'
      
      // Marcar como excluída para este usuário
      const { error: updateError } = await supabase
        .from('conversations')
        .update({ [updateField]: true })
        .eq('id', conversationId)

      if (updateError) {
        console.error('❌ Erro ao marcar conversa como excluída:', updateError)
        throw updateError
      }
      
      console.log('✅ Conversa marcada como excluída para o usuário')

      // Atualizar lista de conversas removendo a conversa excluída
      setConversations(prev => prev.filter(conv => conv.id !== conversationId))
      
      console.log('✅ Lista de conversas atualizada')

      // Mostrar mensagem de sucesso
      toast({
        title: "Conversa excluída",
        description: "A conversa foi excluída com sucesso.",
        variant: "default"
      })
    } catch (err) {
      console.error('❌ Erro ao excluir conversa:', err)
      throw err
    }
  }

  useEffect(() => {
    if (userId) {
      fetchConversations()
    }
  }, [userId])

  // Limpeza dos timeouts ao desmontar
  useEffect(() => {
    return () => {
      updateTimeouts.current.forEach(timeout => clearTimeout(timeout))
      updateTimeouts.current.clear()
      unreadCountCache.current.clear()
    }
  }, [])

  return {
    conversations,
    messages,
    loading,
    error,
    fetchConversations,
    fetchMessages,
    loadMoreMessages,
    sendMessage,
    getOrCreateConversation,
    markMessagesAsRead,
    setupRealtime,
    setupConversationsRealtime,
    updateConversationUnreadCount,
    archiveConversation,
    unarchiveConversation,
    deleteConversation
  }
}
