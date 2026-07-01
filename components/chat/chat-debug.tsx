"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"
import { useToast } from "@/hooks/use-toast"

interface ChatDebugProps {
  currentUserId: string
}

export function ChatDebug({ currentUserId }: ChatDebugProps) {
  const [debugInfo, setDebugInfo] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  
  const supabase = createClient()
  const { toast } = useToast()

  const runDebugTests = async () => {
    setLoading(true)
    setDebugInfo(null)
    
    try {
      const results: any = {
        timestamp: new Date().toISOString(),
        currentUserId,
        tests: {}
      }

      // Teste 1: Verificar se as tabelas existem
      console.log('Teste 1: Verificando tabelas...')
      
      // Testar se a tabela conversations existe
      const { data: conversationsTest, error: conversationsError } = await supabase
        .from('conversations')
        .select('id')
        .limit(1)

      // Testar se a tabela messages existe
      const { data: messagesTest, error: messagesError } = await supabase
        .from('messages')
        .select('id')
        .limit(1)

      results.tests.tablesExist = {
        success: !conversationsError && !messagesError,
        conversationsError: conversationsError?.message,
        messagesError: messagesError?.message,
        conversationsExists: !conversationsError,
        messagesExists: !messagesError
      }

      // Teste 2: Verificar perfis disponíveis
      console.log('Teste 2: Verificando perfis...')
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, full_name, company_name, account_type')
        .neq('id', currentUserId)
        .limit(5)

      results.tests.profilesAvailable = {
        success: !profilesError,
        error: profilesError?.message,
        data: profiles,
        count: profiles?.length || 0
      }

      // Teste 3: Tentar criar uma conversa de teste
      if (profiles && profiles.length > 0) {
        console.log('Teste 3: Criando conversa de teste...')
        const testUserId = profiles[0].id
        
        const { data: conversation, error: conversationError } = await supabase
          .from('conversations')
          .insert({
            participant_1_id: currentUserId,
            participant_2_id: testUserId
          })
          .select()
          .single()

        results.tests.createConversation = {
          success: !conversationError,
          error: conversationError?.message,
          data: conversation
        }

        // Se conseguiu criar, tentar enviar uma mensagem
        if (conversation && !conversationError) {
          console.log('Teste 4: Enviando mensagem de teste...')
          const { data: message, error: messageError } = await supabase
            .from('messages')
            .insert({
              conversation_id: conversation.id,
              sender_id: currentUserId,
              content: 'Mensagem de teste do debug'
            })
            .select()
            .single()

          results.tests.sendMessage = {
            success: !messageError,
            error: messageError?.message,
            data: message
          }

          // Limpar dados de teste
          await supabase.from('messages').delete().eq('conversation_id', conversation.id)
          await supabase.from('conversations').delete().eq('id', conversation.id)
        }
      }

      // Teste 4: Verificar conversas existentes
      console.log('Teste 5: Verificando conversas existentes...')
      const { data: existingConversations, error: existingConversationsError } = await supabase
        .from('conversations')
        .select(`
          *,
          participant_1:profiles!conversations_participant_1_id_fkey(*),
          participant_2:profiles!conversations_participant_2_id_fkey(*)
        `)
        .or(`participant_1_id.eq.${currentUserId},participant_2_id.eq.${currentUserId}`)

      results.tests.existingConversations = {
        success: !existingConversationsError,
        error: existingConversationsError?.message,
        data: existingConversations,
        count: existingConversations?.length || 0
      }

      setDebugInfo(results)
      
      toast({
        title: "Debug Concluído",
        description: "Verifique os resultados abaixo"
      })

    } catch (error) {
      console.error('Erro no debug:', error)
      toast({
        title: "Erro no Debug",
        description: "Ocorreu um erro durante os testes",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader>
        <CardTitle className="text-white">Debug do Chat</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button 
          onClick={runDebugTests}
          disabled={loading}
          className="bg-purple-600 hover:bg-purple-700 text-white"
        >
          {loading ? 'Executando Testes...' : 'Executar Testes de Debug'}
        </Button>

        {debugInfo && (
          <div className="mt-4">
            <h4 className="text-white font-medium mb-2">Resultados dos Testes:</h4>
            <pre className="bg-gray-800 p-4 rounded-lg text-sm text-gray-300 overflow-auto max-h-96">
              {JSON.stringify(debugInfo, null, 2)}
            </pre>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
