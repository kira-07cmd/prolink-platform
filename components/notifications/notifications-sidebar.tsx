"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { X, Bell, Heart, MessageCircle, Users, Briefcase } from "lucide-react"

interface Notification {
  id: string
  type: 'like' | 'comment' | 'connection' | 'job' | 'general'
  title: string
  message: string
  read: boolean
  created_at: string
  from_user?: {
    id: string
    full_name?: string
    company_name?: string
    avatar_url?: string
    account_type: string
  }
}

interface NotificationsSidebarProps {
  isOpen: boolean
  onClose: () => void
  userId: string
}

export function NotificationsSidebar({ isOpen, onClose, userId }: NotificationsSidebarProps) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  // Buscar notificações
  const fetchNotifications = async () => {
    setLoading(true)
    try {
      // Por enquanto, vamos criar notificações mock
      // Em uma implementação real, você criaria uma tabela de notificações no Supabase
      const mockNotifications: Notification[] = [
        {
          id: '1',
          type: 'like',
          title: 'Nova curtida',
          message: 'João Silva curtiu seu post sobre React',
          read: false,
          created_at: new Date().toISOString(),
          from_user: {
            id: '1',
            full_name: 'João Silva',
            avatar_url: '/placeholder-user.jpg',
            account_type: 'personal'
          }
        },
        {
          id: '2',
          type: 'connection',
          title: 'Nova conexão',
          message: 'Maria Santos aceitou seu convite de conexão',
          read: false,
          created_at: new Date(Date.now() - 3600000).toISOString(),
          from_user: {
            id: '2',
            full_name: 'Maria Santos',
            avatar_url: '/placeholder-user.jpg',
            account_type: 'personal'
          }
        },
        {
          id: '3',
          type: 'job',
          title: 'Nova vaga',
          message: 'TechCorp publicou uma nova vaga de Desenvolvedor Frontend',
          read: true,
          created_at: new Date(Date.now() - 7200000).toISOString(),
          from_user: {
            id: '3',
            company_name: 'TechCorp',
            avatar_url: '/placeholder-user.jpg',
            account_type: 'company'
          }
        }
      ]
      
      setNotifications(mockNotifications)
    } catch (error) {
      console.error('Erro ao buscar notificações:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isOpen && userId) {
      fetchNotifications()
    }
  }, [isOpen, userId])

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'like':
        return <Heart className="w-4 h-4 text-red-500" />
      case 'comment':
        return <MessageCircle className="w-4 h-4 text-blue-500" />
      case 'connection':
        return <Users className="w-4 h-4 text-green-500" />
      case 'job':
        return <Briefcase className="w-4 h-4 text-purple-500" />
      default:
        return <Bell className="w-4 h-4 text-gray-500" />
    }
  }

  const getDisplayName = (user: any) => {
    return user?.account_type === 'company' ? user?.company_name : user?.full_name
  }

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <>
      {/* Sidebar */}
      <div className={`fixed top-0 right-0 h-full w-80 bg-gray-900 border-l border-gray-800 transform transition-transform duration-300 ease-in-out z-50 ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-white" />
            <h2 className="text-lg font-semibold text-white">
              Notificações
              {unreadCount > 0 && (
                <span className="ml-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                  {unreadCount}
                </span>
              )}
            </h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-gray-400 hover:text-white hover:bg-gray-800"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-4 text-center text-gray-400">
              Carregando notificações...
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-4 text-center text-gray-400">
              Nenhuma notificação
            </div>
          ) : (
            <div className="p-2">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-3 rounded-lg mb-2 cursor-pointer transition-colors ${
                    notification.read 
                      ? 'bg-gray-800 hover:bg-gray-700' 
                      : 'bg-blue-900/30 hover:bg-blue-900/50 border-l-2 border-blue-500'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0">
                      {notification.from_user ? (
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={notification.from_user.avatar_url || ""} />
                          <AvatarFallback className="bg-purple-600 text-white text-xs">
                            {getDisplayName(notification.from_user)?.charAt(0) || 'U'}
                          </AvatarFallback>
                        </Avatar>
                      ) : (
                        <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center">
                          {getNotificationIcon(notification.type)}
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {getNotificationIcon(notification.type)}
                        <h3 className="text-sm font-medium text-white truncate">
                          {notification.title}
                        </h3>
                      </div>
                      <p className="text-xs text-gray-300 mb-1">
                        {notification.message}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(notification.created_at).toLocaleString('pt-BR')}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
