"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Check } from "lucide-react"
import { useChat } from "@/hooks/use-chat"
import { useToast } from "@/hooks/use-toast"
import { createClient } from "@/lib/supabase/client"
import { useConnections } from "@/hooks/use-connections"

interface ShareModalProps {
  isOpen: boolean
  onClose: () => void
  postId: string
  userId: string
}

export function ShareModal({ isOpen, onClose, postId, userId }: ShareModalProps) {
  const [selectedUsers, setSelectedUsers] = useState<string[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [sending, setSending] = useState(false)
  
  const supabase = createClient()
  const { toast } = useToast()
  const { getOrCreateConversation, sendMessage } = useChat(userId)
  const { followers, following } = useConnections(userId)

  // Buscar usuários (conexões + busca)
  useEffect(() => {
    const fetchUsers = async () => {
      if (!searchTerm.trim()) {
        // Mostrar conexões quando não há busca
        const connections = [
          ...(followers || []).map((c: any) => c.following).filter((u: any) => u && u.id),
          ...(following || []).map((c: any) => c.follower).filter((u: any) => u && u.id)
        ]
        // Remover duplicatas e valores inválidos
        const uniqueConnections = connections.filter(
          (user: any, index: number, self: any[]) =>
            user && user.id && index === self.findIndex((u: any) => u && u.id && u.id === user.id)
        )
        setUsers(uniqueConnections.filter((u: any) => u && u.id && u.id !== userId))
        return
      }

      setLoading(true)
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .or(`full_name.ilike.%${searchTerm}%,company_name.ilike.%${searchTerm}%`)
          .neq('id', userId)
          .limit(20)

        if (error) {
          console.warn('Erro ao buscar usuários:', error)
          setUsers([])
          return
        }

        setUsers(data || [])
      } catch (error) {
        console.warn('Erro ao buscar usuários:', error)
        setUsers([])
      } finally {
        setLoading(false)
      }
    }

    fetchUsers()
  }, [searchTerm, followers, following, userId])

  const toggleUser = (userId: string) => {
    setSelectedUsers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    )
  }

  const handleShare = async () => {
    if (selectedUsers.length === 0) {
      toast({
        title: "Erro",
        description: "Selecione pelo menos um usuário",
        variant: "destructive"
      })
      return
    }

    setSending(true)
    try {
      const postUrl = `${window.location.origin}/post/${postId}`
      const messageText = `Confira este post: ${postUrl}`

      // Enviar mensagem para cada usuário selecionado
      for (const targetUserId of selectedUsers) {
        try {
          const conversation = await getOrCreateConversation(targetUserId)
          if (conversation) {
            await sendMessage({
              conversation_id: conversation.id,
              content: messageText,
              message_type: 'text'
            })
          }
        } catch (error) {
          console.warn(`Erro ao enviar para usuário ${targetUserId}:`, error)
          // Continuar enviando para outros usuários mesmo se um falhar
        }
      }

      toast({
        title: "Sucesso!",
        description: `Post compartilhado com ${selectedUsers.length} ${selectedUsers.length === 1 ? 'pessoa' : 'pessoas'}`,
        className: "bg-green-600 border-green-500 text-white"
      })

      setSelectedUsers([])
      onClose()
    } catch (error) {
      console.warn('Erro ao compartilhar:', error)
      toast({
        title: "Erro",
        description: "Não foi possível compartilhar o post. Tente novamente.",
        variant: "destructive"
      })
    } finally {
      setSending(false)
    }
  }

  const displayName = (user: any) => {
    return user?.account_type === "company" 
      ? user.company_name 
      : user?.full_name
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] bg-gray-900 border-gray-800">
        <DialogHeader>
          <DialogTitle className="text-white">Compartilhar post</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Busca */}
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar pessoas..."
            className="bg-gray-800 border-gray-700 text-white placeholder-gray-400"
          />

          {/* Lista de usuários */}
          <div className="max-h-[400px] overflow-y-auto space-y-2">
            {loading ? (
              <div className="text-center text-gray-400 py-4">
                Carregando...
              </div>
            ) : users.length === 0 ? (
              <div className="text-center text-gray-400 py-4">
                Nenhum usuário encontrado
              </div>
            ) : (
              users
                .filter((user) => user && user.id)
                .map((user) => {
                  const name = displayName(user)
                  const isSelected = selectedUsers.includes(user.id)

                  return (
                    <div
                      key={user.id}
                      onClick={() => toggleUser(user.id)}
                      className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-purple-600/20 border border-purple-500"
                          : "bg-gray-800 hover:bg-gray-700 border border-transparent"
                      }`}
                    >
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={user.avatar_url || "/placeholder.svg"} />
                        <AvatarFallback className="bg-purple-600 text-white">
                          {name?.charAt(0) || "U"}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1">
                        <p className="text-white text-sm font-medium">{name}</p>
                        {user.account_type === "company" && (
                          <p className="text-gray-400 text-xs">Empresa</p>
                        )}
                      </div>

                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-purple-600 flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>
                  )
                })
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            className="border-gray-600 text-gray-300 hover:bg-gray-700"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleShare}
            disabled={selectedUsers.length === 0 || sending}
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            {sending ? "Enviando..." : `Enviar (${selectedUsers.length})`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

