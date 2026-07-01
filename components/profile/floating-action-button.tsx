"use client"

import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { useState } from "react"
import { CreatePostModal } from "@/components/profile/create-post-modal"

interface FloatingActionButtonProps {
  isOwnProfile?: boolean
}

export function FloatingActionButton({ isOwnProfile = false }: FloatingActionButtonProps) {
  const [showCreatePost, setShowCreatePost] = useState(false)

  if (!isOwnProfile) {
    return null
  }

  return (
    <>
      <Button
        className="fixed bottom-8 right-8 w-14 h-14 rounded-full bg-purple-600 hover:bg-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 z-50"
        onClick={() => setShowCreatePost(true)}
      >
        <Plus className="w-6 h-6" />
      </Button>

      {showCreatePost && (
        <CreatePostModal 
          onClose={() => setShowCreatePost(false)}
        />
      )}
    </>
  )
}
