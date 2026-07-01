"use client"

import { useState } from "react"
import { ProfileNavigation } from "./profile-navigation"
import { ProfilePostsGrid } from "./profile-posts-grid"

interface ProfileContentProps {
  userId: string
  isOwnProfile: boolean
}

export function ProfileContent({ userId, isOwnProfile }: ProfileContentProps) {
  const [activeTab, setActiveTab] = useState("feed")

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId)
  }

  return (
    <>
      {/* Navegação com Abas */}
      <ProfileNavigation activeTab={activeTab} onTabChange={handleTabChange} />

      {/* Conteúdo Principal - Grid de Posts */}
      <ProfilePostsGrid 
        userId={userId} 
        isOwnProfile={isOwnProfile} 
        postType={activeTab as 'feed' | 'posts' | 'about' | 'experience' | 'education'}
      />
    </>
  )
}
