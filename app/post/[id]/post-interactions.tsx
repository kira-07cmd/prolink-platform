"use client"

import { useState } from "react"
import { Heart, MessageCircle, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLikes } from "@/hooks/use-likes"
import { ShareModal } from "./share-modal"

interface PostInteractionsProps {
  postId: string
  userId: string
  initialLikesCount: number
  initialSharesCount: number
  initialCommentsCount: number
  onCommentsClick?: () => void
  onLikesClick?: () => void
}

export function PostInteractions({ 
  postId, 
  userId, 
  initialLikesCount, 
  initialSharesCount,
  initialCommentsCount,
  onCommentsClick,
  onLikesClick
}: PostInteractionsProps) {
  const [shareModalOpen, setShareModalOpen] = useState(false)
  const { isLiked, likesCount, loading: likesLoading, toggleLike } = useLikes({ 
    postId, 
    userId,
    initialLikesCount
  })

  return (
    <>
      <div className="flex items-center gap-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            toggleLike()
            onLikesClick?.()
          }}
          disabled={likesLoading}
          className={`p-0 transition-colors ${
            isLiked 
              ? "text-red-500 hover:text-red-400" 
              : "text-purple-400 hover:text-purple-300"
          }`}
        >
          <Heart 
            className={`w-5 h-5 mr-2 ${isLiked ? "fill-current" : ""}`} 
          />
          <span className="text-sm">{likesCount}</span>
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={onCommentsClick}
          className="text-purple-400 hover:text-purple-300 p-0"
        >
          <MessageCircle className="w-5 h-5 mr-2" />
          <span className="text-sm">{initialCommentsCount}</span>
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShareModalOpen(true)}
          className="text-purple-400 hover:text-purple-300 p-0"
        >
          <Send className="w-5 h-5" />
        </Button>
      </div>

      <ShareModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        postId={postId}
        userId={userId}
      />
    </>
  )
}
