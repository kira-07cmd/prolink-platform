"use client"

import { useState, useEffect } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Archive, ArchiveRestore, MoreVertical, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { useChat } from "@/hooks/use-chat"
import { Profile } from "@/lib/types"
import { SimpleStartConversation } from "./simple-start-conversation"

interface ConversationsListProps {
  currentUserId: string
  selectedConversation: string | null
  onSelectConversation: (conversationId: string) => void
}

export function ConversationsList({
  currentUserId,
  selectedConversation,
  onSelectConversation,
}: ConversationsListProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [activeTab, setActiveTab] = useState("active")
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [conversationToDelete, setConversationToDelete] = useState<string | null>(null)
  
  const { conversations, loading, fetchConversations, setupConversationsRealtime, markMessagesAsRead, archiveConversation, unarchiveConversation, deleteConversation } = useChat(currentUserId)

  const getDisplayName = (profile: Profile) => {
    return profile.account_type === 'company' ? profile.company_name : profile.full_name
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)
    
    if (diffInSeconds < 60) return 'agora'
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}d`
    return date.toLocaleDateString('pt-BR')
  }

  // Separar conversas ativas e arquivadas
  const activeConversations = conversations.filter((conv) => !conv.is_archived)
  const archivedConversations = conversations.filter((conv) => conv.is_archived)

  const filteredActiveConversations = activeConversations.filter((conv) => {
    const participantName = getDisplayName(conv.other_participant) || 'Usuário'
    return participantName.toLowerCase().includes(searchTerm.toLowerCase())
  })

  const filteredArchivedConversations = archivedConversations.filter((conv) => {
    const participantName = getDisplayName(conv.other_participant) || 'Usuário'
    return participantName.toLowerCase().includes(searchTerm.toLowerCase())
  })

  // Configurar real-time para conversas
  useEffect(() => {
    const cleanup = setupConversationsRealtime()
    return cleanup
  }, [currentUserId, setupConversationsRealtime])

  // Fechar menu ao clicar fora
  useEffect(() => {
    const handleClickOutside = () => {
      setOpenMenuId(null)
    }
    
    if (openMenuId) {
      document.addEventListener('click', handleClickOutside)
      return () => document.removeEventListener('click', handleClickOutside)
    }
  }, [openMenuId])

  if (loading) {
    return (
      <div className="h-full flex flex-col">
        <div className="p-4 border-b border-gray-800">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Buscar conversas..."
              disabled
              className="pl-10 bg-gray-800 border-gray-700 text-white placeholder-gray-400"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="p-3 border-b border-gray-800">
              <div className="flex items-start gap-2">
                <div className="w-10 h-10 bg-gray-700 rounded-full animate-pulse"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-700 rounded w-3/4 mb-2 animate-pulse"></div>
                  <div className="h-3 bg-gray-700 rounded w-1/2 animate-pulse"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  const handleConversationStarted = async (conversationId: string) => {
    onSelectConversation(conversationId)
    // Marcar como lidas ao abrir
    try {
      await markMessagesAsRead(conversationId)
    } finally {
      fetchConversations()
    }
  }

  const handleArchiveConversation = async (conversationId: string) => {
    await archiveConversation(conversationId)
  }

  const handleUnarchiveConversation = async (conversationId: string) => {
    await unarchiveConversation(conversationId)
  }

  const handleDeleteConversation = (conversationId: string) => {
    setConversationToDelete(conversationId)
    setShowDeleteConfirm(true)
    setOpenMenuId(null)
  }

  const confirmDeleteConversation = async () => {
    if (conversationToDelete) {
      try {
        console.log('🗑️ Confirmando exclusão da conversa:', conversationToDelete)
        await deleteConversation(conversationToDelete)
        console.log('✅ Conversa excluída com sucesso')
        setShowDeleteConfirm(false)
        setConversationToDelete(null)
      } catch (error) {
        console.error('❌ Erro ao excluir conversa:', error)
        // Aqui você pode adicionar um toast de erro se quiser
        alert('Erro ao excluir conversa. Verifique o console para mais detalhes.')
      }
    }
  }

  const cancelDeleteConversation = () => {
    setShowDeleteConfirm(false)
    setConversationToDelete(null)
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header with New Conversation Button */}
      <div className="p-3 border-b border-gray-800">
        <div className="flex items-center gap-2 mb-2">
          <SimpleStartConversation 
            currentUserId={currentUserId} 
            onConversationStarted={handleConversationStarted}
          />
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Buscar conversas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-purple-500"
          />
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList className="grid w-full grid-cols-2 bg-gray-900">
          <TabsTrigger value="active" className="text-gray-300 data-[state=active]:text-white">
            Ativas
          </TabsTrigger>
          <TabsTrigger value="archived" className="text-gray-300 data-[state=active]:text-white">
            Arquivadas
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="flex-1 overflow-y-auto">
          {filteredActiveConversations.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <p className="text-gray-400 text-lg">Nenhuma conversa ativa</p>
                <p className="text-gray-500 text-sm mt-2">
                  {searchTerm ? 'Tente outro termo de busca' : 'Inicie uma conversa com alguém!'}
                </p>
              </div>
            </div>
          ) : (
            filteredActiveConversations.map((conversation) => (
              <div
                key={conversation.id}
                className={cn(
                  "p-3 border-b border-gray-800 cursor-pointer hover:bg-gray-800/50 transition-colors relative",
                  selectedConversation === conversation.id && "bg-gray-800",
                  conversation.unread_count > 0 && "border-l-2 border-l-purple-500"
                )}
              >
                <div className="flex items-start gap-2">
                  <div className="relative">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={conversation.other_participant?.avatar_url || "/placeholder.svg"} />
                      <AvatarFallback className="bg-purple-600 text-white">
                        {getDisplayName(conversation.other_participant!)?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                  </div>

                  <div className="flex-1 min-w-0" onClick={() => onSelectConversation(conversation.id)}>
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-white font-medium text-sm truncate">
                        {getDisplayName(conversation.other_participant!) || 'Usuário'}
                      </h3>
                      <div className="flex items-center gap-2">
                        {selectedConversation !== conversation.id && conversation.unread_count > 0 && (
                          <Badge variant="destructive" className="text-xs px-1.5 py-0.5 min-w-[18px] h-[18px] flex items-center justify-center">
                            {conversation.unread_count > 99 ? '99+' : conversation.unread_count}
                          </Badge>
                        )}
                        {conversation.last_message_at && (
                          <span className="text-gray-400 text-xs">
                            {formatTimeAgo(conversation.last_message_at)}
                          </span>
                        )}
                      </div>
                    </div>

                    {conversation.last_message && (
                      <p className={cn(
                        "text-sm line-clamp-2 leading-tight",
                        conversation.unread_count > 0 ? "text-white font-medium" : "text-gray-400"
                      )}>
                        {conversation.last_message.content}
                      </p>
                    )}
                  </div>

                  <div className="relative">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-gray-400 hover:text-white"
                      onClick={(e) => {
                        e.stopPropagation()
                        setOpenMenuId(openMenuId === conversation.id ? null : conversation.id)
                      }}
                    >
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                    
                    {openMenuId === conversation.id && (
                      <div className="absolute right-0 top-8 z-50 bg-gray-800 border border-gray-700 rounded-md shadow-lg min-w-[120px]">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleArchiveConversation(conversation.id)
                            setOpenMenuId(null)
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-700 first:rounded-t-md"
                        >
                          <Archive className="h-4 w-4" />
                          Arquivar
                        </button>
                        {/* <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDeleteConversation(conversation.id)
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-900/20 last:rounded-b-md"
                        >
                          <Trash2 className="h-4 w-4" />
                          Excluir
                        </button> */}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </TabsContent>

        <TabsContent value="archived" className="flex-1 overflow-y-auto">
          {filteredArchivedConversations.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <p className="text-gray-400 text-lg">Nenhuma conversa arquivada</p>
                <p className="text-gray-500 text-sm mt-2">
                  {searchTerm ? 'Tente outro termo de busca' : 'As conversas arquivadas aparecerão aqui'}
                </p>
              </div>
            </div>
          ) : (
            filteredArchivedConversations.map((conversation) => (
              <div
                key={conversation.id}
                className="p-3 border-b border-gray-800 cursor-pointer hover:bg-gray-800/50 transition-colors relative"
              >
                <div className="flex items-start gap-2">
                  <div className="relative">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={conversation.other_participant?.avatar_url || "/placeholder.svg"} />
                      <AvatarFallback className="bg-purple-600 text-white">
                        {getDisplayName(conversation.other_participant!)?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                  </div>

                  <div className="flex-1 min-w-0" onClick={() => onSelectConversation(conversation.id)}>
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-white font-medium text-sm truncate">
                        {getDisplayName(conversation.other_participant!) || 'Usuário'}
                      </h3>
                      <div className="flex items-center gap-2">
                        {conversation.last_message_at && (
                          <span className="text-gray-400 text-xs">
                            {formatTimeAgo(conversation.last_message_at)}
                          </span>
                        )}
                      </div>
                    </div>

                    {conversation.last_message && (
                      <p className="text-gray-400 text-sm line-clamp-2 leading-tight">
                        {conversation.last_message.content}
                      </p>
                    )}
                  </div>

                  <div className="relative">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-gray-400 hover:text-white"
                      onClick={(e) => {
                        e.stopPropagation()
                        setOpenMenuId(openMenuId === conversation.id ? null : conversation.id)
                      }}
                    >
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                    
                    {openMenuId === conversation.id && (
                      <div className="absolute right-0 top-8 z-50 bg-gray-800 border border-gray-700 rounded-md shadow-lg min-w-[120px]">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleUnarchiveConversation(conversation.id)
                            setOpenMenuId(null)
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-700 first:rounded-t-md"
                        >
                          <ArchiveRestore className="h-4 w-4" />
                          Desarquivar
                        </button>
                        {/* <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDeleteConversation(conversation.id)
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-900/20 last:rounded-b-md"
                        >
                          <Trash2 className="h-4 w-4" />
                          Excluir
                        </button> */}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </TabsContent>
      </Tabs>

      {/* Modal de Confirmação de Exclusão */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-900/20 rounded-full flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <h3 className="text-white font-medium">Excluir Conversa</h3>
                <p className="text-gray-400 text-sm">Esta ação não pode ser desfeita</p>
              </div>
            </div>
            
            <p className="text-gray-300 mb-6">
              Tem certeza que deseja excluir esta conversa? Todas as mensagens serão permanentemente removidas.
            </p>
            
            <div className="flex gap-3 justify-end">
              <Button
                variant="outline"
                onClick={cancelDeleteConversation}
                className="bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600"
              >
                Cancelar
              </Button>
              <Button
                onClick={confirmDeleteConversation}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                Excluir
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
