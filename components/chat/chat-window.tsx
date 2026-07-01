"use client"

import { useState, useEffect, useRef } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Send } from "lucide-react"
import { cn } from "@/lib/utils"
import { useChat, Message } from "@/hooks/use-chat"
import { createClient } from "@/lib/supabase/client"

interface ChatWindowProps {
  conversationId: string
  currentUserId: string
}

export function ChatWindow({ conversationId, currentUserId }: ChatWindowProps) {
  const [newMessage, setNewMessage] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [hasMoreMessages, setHasMoreMessages] = useState(true)
  const [participant, setParticipant] = useState<any>(null)
  const [forceRender, setForceRender] = useState(0)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  
  const { messages, sendMessage, fetchMessages, loadMoreMessages, markMessagesAsRead, setupRealtime } = useChat(currentUserId)
  const supabase = createClient()

  // Buscar informações da conversa e mensagens
  useEffect(() => {
    let cleanupRealtime: (() => void) | undefined

    const loadConversation = async () => {
      setIsLoading(true)
      try {
        // Buscar informações da conversa
        const { data: conversation, error: convError } = await supabase
          .from('conversations')
          .select(`
            *,
            participant_1:profiles!conversations_participant_1_id_fkey(*),
            participant_2:profiles!conversations_participant_2_id_fkey(*)
          `)
          .eq('id', conversationId)
          .single()

        if (convError) throw convError

        // Determinar o outro participante
        const otherParticipant = conversation.participant_1_id === currentUserId 
          ? conversation.participant_2 
          : conversation.participant_1

        setParticipant(otherParticipant)

        // Buscar mensagens
        await fetchMessages(conversationId)

        // Marcar mensagens como lidas
        await markMessagesAsRead(conversationId)

        // Configurar real-time
        cleanupRealtime = setupRealtime(conversationId)
        
        // Garantir que ao abrir a conversa role até o final
        requestAnimationFrame(() => {
          if (scrollRef.current) {
            scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
          } else if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: "smooth" })
          }
        })
        
      } catch (error) {
        console.error('Erro ao carregar conversa:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadConversation()

    // Cleanup function para remover o listener quando o componente desmontar
    return () => {
      if (cleanupRealtime) {
        cleanupRealtime()
      }
    }
  }, [conversationId, currentUserId])

  // Estado para controlar se deve rolar ao final
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true)

  useEffect(() => {
    // Só rolar para o final se for uma nova mensagem e o usuário estiver no final
    if (shouldAutoScroll && messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }
  }, [messages, forceRender, shouldAutoScroll])

  // Ao rolar até o fim, marcar mensagens como lidas
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    
    const handleScroll = () => {
      const threshold = 16 // px de tolerância
      const isAtBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - threshold
      if (isAtBottom) {
        // Limpar não lidas desta conversa
        markMessagesAsRead(conversationId)
        // Reabilitar auto-scroll se estiver no final
        setShouldAutoScroll(true)
      } else {
        // Desabilitar auto-scroll se não estiver no final
        setShouldAutoScroll(false)
      }
    }
    
    el.addEventListener('scroll', handleScroll)
    // Rodar uma vez ao montar, caso já esteja no fim
    handleScroll()
    
    return () => {
      el.removeEventListener('scroll', handleScroll)
    }
  }, [conversationId, markMessagesAsRead])

  // Forçar re-renderização quando currentUserId mudar
  useEffect(() => {
    setForceRender(prev => prev + 1)
  }, [currentUserId])

  const handleSendMessage = async () => {
    if (!newMessage.trim() || isSending) return

    const messageContent = newMessage.trim()
    setNewMessage("") // Limpar imediatamente para melhor UX
    setIsSending(true)
    
    try {
      await sendMessage({
        conversation_id: conversationId,
        content: messageContent
      })
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error)
      // Restaurar mensagem em caso de erro
      setNewMessage(messageContent)
    } finally {
      setIsSending(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const handleLoadMore = async () => {
    setIsLoadingMore(true)
    setShouldAutoScroll(false) // Desabilitar auto-scroll ao carregar mais mensagens
    try {
      const result = await loadMoreMessages(conversationId)
      setHasMoreMessages(result.hasMore)
    } finally {
      setIsLoadingMore(false)
    }
  }

  const getDisplayName = (profile: any) => {
    return profile?.account_type === 'company' ? profile.company_name : profile.full_name
  }

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString("pt-BR", { 
      hour: "2-digit", 
      minute: "2-digit" 
    })
  }

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Carregando conversa...</p>
        </div>
      </div>
    )
  }

  if (!participant) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-gray-400">Conversa não encontrada</p>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Chat Header */}
      <div className="p-4 border-b border-gray-800 bg-gray-900">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Avatar className="w-10 h-10">
              <AvatarImage src={participant.avatar_url || "/placeholder.svg"} />
              <AvatarFallback className="bg-purple-600 text-white">
                {getDisplayName(participant)?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
            {/* TODO: Implementar status online/offline */}
          </div>
          <div>
            <h2 className="text-white font-medium">{getDisplayName(participant) || 'Usuário'}</h2>
            <p className="text-gray-400 text-sm">
              {participant?.account_type === 'company' ? 'Empresa' : 'Usuário'}
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Botão Carregar Mais Mensagens */}
        {messages.length > 0 && hasMoreMessages && (
          <div className="flex justify-center">
            <Button
              onClick={handleLoadMore}
              disabled={isLoadingMore}
              variant="outline"
              size="sm"
              className="bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700 hover:text-white"
            >
              {isLoadingMore ? (
                <>
                  <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin mr-2"></div>
                  Carregando...
                </>
              ) : (
                'Carregar mais mensagens'
              )}
            </Button>
          </div>
        )}

        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <p className="text-gray-400 text-lg">Nenhuma mensagem ainda</p>
              <p className="text-gray-500 text-sm mt-2">Seja o primeiro a enviar uma mensagem!</p>
            </div>
          </div>
        ) : (
          messages.map((message) => {
            const isOwn = message.sender_id === currentUserId
            console.log('Message debug:', {
              messageId: message.id,
              senderId: message.sender_id,
              currentUserId,
              isOwn,
              content: message.content.substring(0, 20) + '...'
            })
            return (
              <div key={`${message.id}-${forceRender}`} className={cn("flex", isOwn ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-xs lg:max-w-md px-4 py-2 rounded-2xl",
                    isOwn ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white" : "bg-gray-800 text-white",
                  )}
                >
                  <p className="text-sm leading-relaxed">{message.content}</p>
                  <p className={cn("text-xs mt-1", isOwn ? "text-purple-100" : "text-gray-400")}>
                    {formatTime(message.created_at)}
                  </p>
                </div>
              </div>
            )
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 border-t border-gray-800 bg-gray-900">
        <div className="flex items-center gap-3">
          <Input
            placeholder="Digite sua mensagem..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            className="flex-1 bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-purple-500"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!newMessage.trim() || isSending}
            className="bg-purple-600 hover:bg-purple-700 text-white p-3"
          >
            {isSending ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
