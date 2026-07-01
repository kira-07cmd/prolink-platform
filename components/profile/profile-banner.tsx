"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ImageUpload } from "@/components/ui/image-upload"
import { ProfileAvatarModal } from "@/components/profile/profile-avatar-modal"
import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { useToast } from "@/hooks/use-toast"

interface Profile {
  id: string
  full_name?: string
  company_name?: string
  avatar_url?: string
  banner_url?: string
  account_type: string
}

interface ProfileBannerProps {
  profile: Profile
  isOwnProfile?: boolean
  onProfileUpdate?: () => void
}

export function ProfileBanner({ profile, isOwnProfile = false, onProfileUpdate }: ProfileBannerProps) {
  const [currentBanner, setCurrentBanner] = useState(profile.banner_url)
  const [currentAvatar, setCurrentAvatar] = useState(profile.avatar_url)
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false)
  const displayName = profile.account_type === "company" ? profile.company_name : profile.full_name
  const supabase = createClient()
  const { toast } = useToast()

  // Atualizar quando o profile mudar
  useEffect(() => {
    setCurrentBanner(profile.banner_url)
    setCurrentAvatar(profile.avatar_url)
  }, [profile.banner_url, profile.avatar_url])

  const handleBannerUpload = async (imageUrl: string) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ banner_url: imageUrl })
        .eq('id', profile.id)

      if (error) throw error

      setCurrentBanner(imageUrl)
      onProfileUpdate?.()
      
      toast({
        title: "Sucesso",
        description: "Foto da capa atualizada com sucesso!"
      })
    } catch (error) {
      console.error('Erro ao atualizar banner:', error)
      toast({
        title: "Erro",
        description: "Não foi possível atualizar a foto da capa",
        variant: "destructive"
      })
    }
  }

  const handleAvatarUpload = async (imageUrl: string) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ avatar_url: imageUrl })
        .eq('id', profile.id)

      if (error) throw error

      setCurrentAvatar(imageUrl)
      onProfileUpdate?.()
      
      toast({
        title: "Sucesso",
        description: "Foto do perfil atualizada com sucesso!"
      })
    } catch (error) {
      console.error('Erro ao atualizar avatar:', error)
      toast({
        title: "Erro",
        description: "Não foi possível atualizar a foto do perfil",
        variant: "destructive"
      })
    }
  }

  const handleAvatarClick = () => {
    setIsAvatarModalOpen(true)
  }

  return (
    <div className="relative">
      {/* Banner */}
      <div 
        className="h-48 md:h-56 lg:h-64 relative overflow-hidden"
        style={{
          background: currentBanner 
            ? `url(${currentBanner}) center/cover no-repeat` 
            : 'linear-gradient(to right, #581c87, #7c3aed, #a855f7)'
        }}
      >
        {isOwnProfile && (
          <div className="absolute top-4 right-4">
            <ImageUpload
              currentImageUrl={currentBanner}
              onImageUpload={handleBannerUpload}
              type="banner"
            />
          </div>
        )}
      </div>

      {/* Profile Picture */}
      <div className="absolute -bottom-12 md:-bottom-14 lg:-bottom-16 left-6">
        <div className="relative">
          <div 
            className="w-24 h-24 md:w-28 md:h-28 lg:w-32 lg:h-32 rounded-full bg-black cursor-pointer hover:scale-105 transition-transform duration-200"
            onClick={handleAvatarClick}
            style={{
              transform: 'translateZ(0)',
              WebkitBackfaceVisibility: 'hidden',
              WebkitPerspective: 1000,
              WebkitTransform: 'translate3d(0, 0, 0)',
              isolation: 'isolate',
              padding: '2px',
              boxShadow: '0 0 0 1px rgba(0, 0, 0, 0.3), inset 0 0 2px rgba(0, 0, 0, 0.4)'
            }}
          >
            <Avatar 
              className="w-full h-full border-0"
              style={{
                boxShadow: '0 0 8px rgba(0, 0, 0, 0.3), inset 0 0 2px rgba(0, 0, 0, 0.2)'
              }}
            >
              <AvatarImage 
                src={currentAvatar || ""} 
                className="rounded-full"
                style={{
                  transform: 'translateZ(0)',
                  WebkitBackfaceVisibility: 'hidden',
                  boxShadow: 'inset 0 0 2px rgba(0, 0, 0, 0.3), 0 0 1px rgba(0, 0, 0, 0.2)'
                }}
              />
              <AvatarFallback className="bg-black text-white text-lg md:text-xl lg:text-2xl rounded-full">
                {displayName?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
          </div>
          
          {/* Botão de editar foto - bem colado à foto */}
          {isOwnProfile && (
            <div className="absolute -right-1 bottom-2">
              <ImageUpload
                currentImageUrl={currentAvatar}
                onImageUpload={handleAvatarUpload}
                type="avatar"
                iconOnly={true}
              />
            </div>
          )}
        </div>
      </div>

      {/* Modal para visualizar foto de perfil */}
      <ProfileAvatarModal
        open={isAvatarModalOpen}
        onOpenChange={setIsAvatarModalOpen}
        avatarUrl={currentAvatar}
        displayName={displayName}
        accountType={profile.account_type}
      />
    </div>
  )
}
