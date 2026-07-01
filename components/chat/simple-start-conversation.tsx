"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, MessageCircle, Users } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useConnections } from "@/hooks/use-connections"
import { useToast } from "@/hooks/use-toast"

interface SimpleStartConversationProps {
  currentUserId: string
  onConversationStarted: (conversationId: string) => void
}

export function SimpleStartConversation({ currentUserId, onConversationStarted }: SimpleStartConversationProps) {
  const [open, setOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [startingConversation, setStartingConversation] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState("connections")
  
  const supabase = createClient()
  const { toast } = useToast()
  const { followers, following, loading: connectionsLoading } = useConnections(currentUserId)

  // Buscar usuários para conversar
  const searchUsers = async (query: string) => {
    if (!query.trim()) {
      setUsers([])
      return
    }

    setLoading(true)
    try {
      console.log('Buscando usuários com query:', query)
      
      // Usar função RPC para busca com email confirmado
      const { data, error } = await supabase
        .rpc('search_users_for_chat', {
          search_term: query,
          current_user_id: currentUserId,
          limit_count: 10
        })

      if (error) {
        console.error('Erro na busca:', error)
        throw error
      }

      console.log('Usuários encontrados:', data?.length || 0)
      setUsers(data || [])
    } catch (error) {
      console.error('Erro ao buscar usuários:', error)
      toast({
        title: "Erro",
        description: "Não foi possível buscar usuários",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      searchUsers(searchTerm)
    }, 300)

    return () => clearTimeout(timeoutId)
  }, [searchTerm])

  const handleStartConversation = async (userId: string) => {
    console.log('Iniciando conversa com usuário:', userId)
    setStartingConversation(userId)
    try {
      // Verificar se já existe conversa
      const { data: existingConversation1 } = await supabase
        .from('conversations')
        .select('*')
        .eq('participant_1_id', currentUserId)
        .eq('participant_2_id', userId)
        .single()

      const { data: existingConversation2 } = await supabase
        .from('conversations')
        .select('*')
        .eq('participant_1_id', userId)
        .eq('participant_2_id', currentUserId)
        .single()

      let conversation = existingConversation1 || existingConversation2

      // Se não existe, criar nova
      if (!conversation) {
        console.log('Criando nova conversa...')
        const { data: newConversation, error: createError } = await supabase
          .from('conversations')
          .insert({
            participant_1_id: currentUserId,
            participant_2_id: userId
          })
          .select()
          .single()

        if (createError) {
          console.error('Erro ao criar conversa:', createError)
          throw createError
        }

        conversation = newConversation
        console.log('Nova conversa criada:', conversation.id)
      } else {
        console.log('Conversa existente encontrada:', conversation.id)
      }

      if (conversation) {
        console.log('Chamando onConversationStarted com ID:', conversation.id)
        onConversationStarted(conversation.id)
        setOpen(false)
        setSearchTerm("")
        setUsers([])
        toast({
          title: "Sucesso",
          description: "Conversa iniciada!"
        })
      }
    } catch (error) {
      console.error('Erro ao iniciar conversa:', error)
      toast({
        title: "Erro",
        description: "Não foi possível iniciar a conversa",
        variant: "destructive"
      })
    } finally {
      setStartingConversation(null)
    }
  }

  const getDisplayName = (profile: any) => {
    return profile.account_type === 'company' ? profile.company_name : profile.full_name
  }

  // Combinar seguidores e seguindo para mostrar todas as conexões
  const getAllConnections = () => {
    const allConnections = []
    
    // Adicionar pessoas que o usuário segue
    following.forEach(connection => {
      if (connection.following && connection.status === 'accepted') {
        allConnections.push({
          ...connection.following,
          connectionType: 'following'
        })
      }
    })
    
    // Adicionar pessoas que seguem o usuário
    followers.forEach(connection => {
      if (connection.follower && connection.status === 'accepted') {
        allConnections.push({
          ...connection.follower,
          connectionType: 'follower'
        })
      }
    })
    
    // Remover duplicatas (pessoas que seguem e são seguidas)
    const uniqueConnections = allConnections.filter((connection, index, self) => 
      index === self.findIndex(c => c.id === connection.id)
    )
    
    return uniqueConnections
  }

  const renderUserItem = (user: any) => (
    <div
      key={user.id}
      className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 transition-colors"
    >
      <Avatar className="w-10 h-10">
        <AvatarImage src={user.avatar_url || "/placeholder.svg"} />
        <AvatarFallback className="bg-purple-600 text-white">
          {getDisplayName(user)?.charAt(0) || 'U'}
        </AvatarFallback>
      </Avatar>
      
      <div className="flex-1 min-w-0">
        <h4 className="text-white font-medium text-sm truncate">
          {getDisplayName(user) || 'Usuário'}
        </h4>
        <p className="text-gray-400 text-xs">
          {user.account_type === 'company' ? 'Empresa' : 'Usuário'}
        </p>
      </div>
      
      <Button
        size="sm"
        onClick={() => handleStartConversation(user.id)}
        disabled={startingConversation === user.id}
        className="bg-purple-600 hover:bg-purple-700 text-white"
      >
        {startingConversation === user.id ? (
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          <MessageCircle className="w-4 h-4" />
        )}
      </Button>
    </div>
  )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-purple-600 hover:bg-purple-700 text-white">
          <MessageCircle className="w-4 h-4 mr-2" />
          Nova Conversa
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md bg-gray-900 border-gray-800">
        <DialogHeader>
          <DialogTitle className="text-white">Iniciar Nova Conversa</DialogTitle>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-gray-800">
            <TabsTrigger value="connections" className="data-[state=active]:bg-purple-600">
              <Users className="w-4 h-4 mr-2" />
              Conexões
            </TabsTrigger>
            <TabsTrigger value="search" className="data-[state=active]:bg-purple-600">
              <Search className="w-4 h-4 mr-2" />
              Buscar
            </TabsTrigger>
          </TabsList>

          <TabsContent value="connections" className="space-y-4 mt-4">
            <div className="max-h-60 overflow-y-auto space-y-2">
              {connectionsLoading ? (
                <div className="text-center py-4">
                  <div className="w-6 h-6 border-2 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <p className="text-gray-400 text-sm mt-2">Carregando conexões...</p>
                </div>
              ) : getAllConnections().length === 0 ? (
                <div className="text-center py-8">
                  <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400 text-sm">Você ainda não tem conexões</p>
                  <p className="text-gray-500 text-xs mt-2">Conecte-se com pessoas para iniciar conversas!</p>
                </div>
              ) : (
                getAllConnections().map((connection) => renderUserItem(connection))
              )}
            </div>
          </TabsContent>

          <TabsContent value="search" className="space-y-4 mt-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Buscar por nome ou empresa..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-gray-800 border-gray-700 text-white placeholder-gray-400"
              />
            </div>

            <div className="max-h-60 overflow-y-auto space-y-2">
              {loading ? (
                <div className="text-center py-4">
                  <div className="w-6 h-6 border-2 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <p className="text-gray-400 text-sm mt-2">Buscando usuários...</p>
                </div>
              ) : users.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-400 text-sm">
                    {searchTerm ? 'Nenhum usuário encontrado' : 'Digite um nome para buscar usuários'}
                  </p>
                </div>
              ) : (
                users.map((user) => renderUserItem(user))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
