"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Story, Profile } from "@/lib/types"
import { X, ChevronLeft, ChevronRight, Trash2 } from "lucide-react"

interface StoryViewerProps {
  isOpen: boolean
  onClose: () => void
  stories: Story[]
  currentIndex: number
  onIndexChange: (index: number) => void
  currentUserId?: string
  onDelete?: (storyId: string) => Promise<void>
}

export function StoryViewer({ isOpen, onClose, stories, currentIndex, onIndexChange, currentUserId, onDelete }: StoryViewerProps) {
  const [progress, setProgress] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const currentStory = stories[currentIndex]
  const isOwner = currentUserId && currentStory?.author_id === currentUserId

  // Progress bar animation
  useEffect(() => {
    if (!isOpen || !isPlaying) return

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          // Story completed, move to next
          if (currentIndex < stories.length - 1) {
            onIndexChange(currentIndex + 1)
            return 0
          } else {
            // All stories completed
            onClose()
            return 0
          }
        }
        return prev + 2 // 5 seconds total (100/2 = 50 intervals of 100ms)
      })
    }, 100)

    return () => clearInterval(interval)
  }, [isOpen, isPlaying, currentIndex, stories.length, onIndexChange, onClose])

  // Reset progress when story changes
  useEffect(() => {
    setProgress(0)
  }, [currentIndex])

  const handlePrevious = () => {
    if (currentIndex > 0) {
      onIndexChange(currentIndex - 1)
    }
  }

  const handleNext = () => {
    if (currentIndex < stories.length - 1) {
      onIndexChange(currentIndex + 1)
    } else {
      onClose()
    }
  }

  const handlePause = () => {
    setIsPlaying(!isPlaying)
  }

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    setShowDeleteDialog(true)
  }

  const handleConfirmDelete = async () => {
    if (!currentStory || !onDelete) return

    setIsDeleting(true)
    try {
      await onDelete(currentStory.id)
      setShowDeleteDialog(false)
      // O componente pai gerencia a atualização da lista e do índice
    } catch (error) {
      console.error('Erro ao deletar story:', error)
    } finally {
      setIsDeleting(false)
    }
  }

  const getDisplayName = (profile: Profile) => {
    return profile.account_type === 'company' ? profile.company_name : profile.full_name
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return 'agora'
    if (diffInHours < 24) return `${diffInHours}h`
    return `${Math.floor(diffInHours / 24)}d`
  }

  if (!currentStory) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-black border-0 p-0 max-w-md h-[600px] overflow-hidden">
        {/* Progress bars */}
        <div className="absolute top-4 left-4 right-4 z-10">
          <div className="flex gap-1">
            {stories.map((_, index) => (
              <div
                key={index}
                className="flex-1 h-1 bg-gray-600 rounded-full overflow-hidden"
              >
                <div
                  className={`h-full transition-all duration-100 ${
                    index < currentIndex
                      ? 'bg-white'
                      : index === currentIndex
                      ? 'bg-white'
                      : 'bg-gray-600'
                  }`}
                  style={{
                    width: index === currentIndex ? `${progress}%` : index < currentIndex ? '100%' : '0%'
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Header */}
        <div className="absolute top-12 left-4 right-4 z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="w-8 h-8">
              <AvatarImage src={currentStory.author?.avatar_url || "/placeholder.svg"} />
              <AvatarFallback className="bg-purple-600 text-white text-xs">
                {getDisplayName(currentStory.author!)?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-white font-medium text-sm">
                {getDisplayName(currentStory.author!) || 'Usuário'}
              </h3>
              <p className="text-gray-300 text-xs">
                {formatTimeAgo(currentStory.created_at)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isOwner && onDelete && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDeleteClick}
                className="text-white hover:bg-gray-800 hover:text-red-400"
                disabled={isDeleting}
              >
                <Trash2 className="w-5 h-5" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-white hover:bg-gray-800"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Story content */}
        <div className="relative w-full h-full">
          {currentStory.image_url ? (
            <img
              src={currentStory.image_url}
              alt="Story"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <p className="text-white text-center text-lg px-8">
                {currentStory.content}
              </p>
            </div>
          )}

          {/* Text overlay */}
          {currentStory.content && currentStory.image_url && (
            <div className="absolute bottom-20 left-4 right-4">
              <p className="text-white text-lg font-medium bg-black/50 backdrop-blur-sm rounded-lg p-4">
                {currentStory.content}
              </p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="absolute inset-y-0 left-0 right-0 flex">
          {/* Previous area */}
          <div
            className="flex-1 flex items-center justify-start p-4 cursor-pointer"
            onClick={handlePrevious}
          >
            {currentIndex > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="text-white hover:bg-gray-800/50"
              >
                <ChevronLeft className="w-6 h-6" />
              </Button>
            )}
          </div>

          {/* Center area - pause/play */}
          <div
            className="flex-1 flex items-center justify-center cursor-pointer"
            onClick={handlePause}
          >
            {!isPlaying && (
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                <div className="w-0 h-0 border-l-[12px] border-l-white border-y-[8px] border-y-transparent ml-1" />
              </div>
            )}
          </div>

          {/* Next area */}
          <div
            className="flex-1 flex items-center justify-end p-4 cursor-pointer"
            onClick={handleNext}
          >
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-gray-800/50"
            >
              <ChevronRight className="w-6 h-6" />
            </Button>
          </div>
        </div>
      </DialogContent>

      {/* Dialog de confirmação de delete */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="bg-gray-900 border-gray-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Deletar Story</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-300">
              Tem certeza que deseja deletar este story? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel 
              className="bg-gray-800 text-white border-gray-700 hover:bg-gray-700"
              disabled={isDeleting}
            >
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
              disabled={isDeleting}
            >
              {isDeleting ? "Deletando..." : "Deletar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  )
}
