"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Plus } from "lucide-react"
import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { useStories } from "@/hooks/use-stories"
import { Profile, Story } from "@/lib/types"
import { CreateStoryModal } from "@/components/stories/create-story-modal"
import { StoryViewer } from "@/components/stories/story-viewer"
import { useRouter } from "next/navigation"

interface StoriesSectionProps {
  userId?: string
}

export function StoriesSection({ userId }: StoriesSectionProps) {
  const { stories, loading, deleteStory, refetch } = useStories(userId)
  const [userProfile, setUserProfile] = useState<Profile | null>(null)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isViewerOpen, setIsViewerOpen] = useState(false)
  const [viewerIndex, setViewerIndex] = useState(0)
  const [selectedUserStories, setSelectedUserStories] = useState<Story[]>([])
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  
  const supabase = createClient()
  const router = useRouter()

  // Buscar perfil do usuário e obter userId atual
  useEffect(() => {
    const fetchUserData = async () => {
      // Obter usuário logado
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setCurrentUserId(user.id)
      }

      // Buscar perfil se userId foi fornecido
      if (userId) {
        try {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single()

          setUserProfile(profile)
        } catch (error) {
          console.error('Erro ao buscar perfil:', error)
        }
      }
    }

    fetchUserData()
  }, [userId])

  const handleCreateStory = () => {
    setIsCreateModalOpen(true)
  }

  const handleViewStory = (index: number) => {
    // Encontrar o primeiro story do usuário selecionado
    const selectedStory = groupedStories[index]
    const userStories = stories.filter(story => story.author?.id === selectedStory.author?.id)
    
    // Definir os stories do usuário selecionado e começar do primeiro
    setSelectedUserStories(userStories)
    setViewerIndex(0)
    setIsViewerOpen(true)
  }

  const handleAvatarClick = (authorId: string, event: React.MouseEvent) => {
    event.stopPropagation() // Prevenir que abra o story viewer
    
    // Encontrar os stories do usuário selecionado
    const userStories = stories.filter(story => story.author?.id === authorId)
    if (userStories.length > 0) {
      setSelectedUserStories(userStories)
      setViewerIndex(0)
      setIsViewerOpen(true)
    }
  }

  const handleDeleteStory = async (storyId: string) => {
    try {
      await deleteStory(storyId)
      // Encontrar o índice do story deletado
      const deletedIndex = selectedUserStories.findIndex(s => s.id === storyId)
      
      // Atualizar a lista de stories selecionados
      const updatedStories = selectedUserStories.filter(s => s.id !== storyId)
      setSelectedUserStories(updatedStories)
      
      // Ajustar o índice se necessário
      if (updatedStories.length === 0) {
        setIsViewerOpen(false)
      } else {
        // Se o story deletado estava antes ou no índice atual, ajustar
        if (deletedIndex <= viewerIndex) {
          const newIndex = Math.max(0, viewerIndex - 1)
          setViewerIndex(newIndex)
        }
        // Se o índice atual ficou maior que o tamanho da lista, ajustar
        if (viewerIndex >= updatedStories.length) {
          setViewerIndex(updatedStories.length - 1)
        }
      }
      
      // Recarregar stories
      refetch()
    } catch (error) {
      console.error('Erro ao deletar story:', error)
      throw error
    }
  }


  const getDisplayName = (profile: Profile) => {
    return profile.account_type === 'company' ? profile.company_name : profile.full_name
  }

  // Agrupar stories por usuário (apenas um círculo por pessoa)
  const groupedStories = stories.reduce((acc, story) => {
    const userId = story.author?.id
    if (userId && !acc.find(group => group.author?.id === userId)) {
      acc.push(story)
    }
    return acc
  }, [] as Story[])

  if (loading) {
    return (
      <div className="mb-6">
        <div className="flex gap-4 overflow-x-auto pb-2">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2 min-w-[90px]">
              <div className="w-20 h-20 bg-gray-300 rounded-full animate-pulse"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="mb-6">
      <div className="flex items-center gap-4 overflow-x-auto pb-2 scrollbar-hide">
        {/* Story do usuário - Adicionar Story */}
        {userProfile && (
          <div className="flex flex-col items-center gap-2 min-w-[90px] cursor-pointer group">
            <div className="relative">
              <div 
                className="w-20 h-20 bg-gray-300 rounded-full group-hover:scale-105 transition-transform cursor-pointer"
                onClick={handleCreateStory}
              >
                <img
                  src={userProfile.avatar_url || "/placeholder-user.jpg"}
                  alt="Seu perfil"
                  className="w-full h-full rounded-full object-cover"
                />
                {/* Ícone + no canto inferior direito */}
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-white rounded-full flex items-center justify-center border-2 border-gray-800">
                  <Plus className="w-3 h-3 text-black" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stories de outros usuários - agrupados por pessoa */}
        {groupedStories.map((story, index) => {
          return (
            <div 
              key={story.author?.id} 
              className="flex flex-col items-center gap-2 min-w-[90px] cursor-pointer group"
              onClick={() => handleViewStory(index)}
            >
              <div className="relative">
                <div className="w-20 h-20 rounded-full p-0.5 group-hover:scale-105 transition-transform border-2 border-purple-500 shadow-lg shadow-purple-500/50">
                  <div className="w-full h-full rounded-full overflow-hidden">
                    <Avatar 
                      className="w-full h-full cursor-pointer hover:opacity-80 transition-opacity"
                      onClick={(e) => handleAvatarClick(story.author?.id || '', e)}
                    >
                      <AvatarImage src={story.author?.avatar_url || "/placeholder-user.jpg"} />
                      <AvatarFallback className="bg-gray-500 text-white text-sm">
                        {getDisplayName(story.author!)?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                </div>
              </div>
            </div>
          )
        })}

        {/* Ícone de triângulo para navegação */}
        {groupedStories.length > 0 && (
          <div className="flex items-center justify-center min-w-[40px]">
            <div className="w-0 h-0 border-l-[12px] border-l-purple-500 border-t-[8px] border-t-transparent border-b-[8px] border-b-transparent"></div>
          </div>
        )}

        {/* Mensagem quando não há stories */}
        {groupedStories.length === 0 && userProfile && (
          <div className="flex items-center justify-center w-full py-8">
            <p className="text-gray-300 text-sm">Nenhum story disponível no momento</p>
          </div>
        )}
      </div>

      {/* Modais */}
      {userProfile && (
        <CreateStoryModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          profile={userProfile}
          userId={userId!}
        />
      )}

      <StoryViewer
        isOpen={isViewerOpen}
        onClose={() => setIsViewerOpen(false)}
        stories={selectedUserStories}
        currentIndex={viewerIndex}
        onIndexChange={setViewerIndex}
        currentUserId={currentUserId || undefined}
        onDelete={handleDeleteStory}
      />
    </div>
  )
}
