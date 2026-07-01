"use client"

import { useRef } from "react"
import { PostInteractions } from "./post-interactions"
import { CommentsSection } from "./comments-section"

interface PostDetailsWrapperProps {
  postId: string
  userId: string
  initialLikesCount: number
  initialSharesCount: number
  initialCommentsCount: number
}

export function PostDetailsWrapper({
  postId,
  userId,
  initialLikesCount,
  initialSharesCount,
  initialCommentsCount
}: PostDetailsWrapperProps) {
  const commentsSectionRef = useRef<{ expandComments: () => void; expandLikes: () => void }>(null)

  const handleCommentsClick = () => {
    commentsSectionRef.current?.expandComments()
  }

  const handleLikesClick = () => {
    commentsSectionRef.current?.expandLikes()
  }

  return (
    <>
      <PostInteractions 
        postId={postId}
        userId={userId}
        initialLikesCount={initialLikesCount}
        initialSharesCount={initialSharesCount}
        initialCommentsCount={initialCommentsCount}
        onCommentsClick={handleCommentsClick}
        onLikesClick={handleLikesClick}
      />
      <CommentsSection 
        ref={commentsSectionRef}
        postId={postId}
        userId={userId}
      />
    </>
  )
}

