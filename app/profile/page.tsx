import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { FeedHeader } from "@/components/feed/feed-header"
import { ProfileBanner } from "@/components/profile/profile-banner"
import { ProfileInfo } from "@/components/profile/profile-info"
import { ProfileContent } from "@/components/profile/profile-content"
import { FloatingActionButton } from "@/components/profile/floating-action-button"

interface ProfilePageProps {
  searchParams: { id?: string; profileId?: string }
}

export default async function ProfilePage({ searchParams }: ProfilePageProps) {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  // Get profile ID from URL params or use current user's ID
  const profileId = searchParams.profileId || searchParams.id || user.id
  const isOwnProfile = profileId === user.id

  // Get profile
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", profileId).single()

  if (!profile) {
    redirect("/auth/register")
  }

  return (
    <div className="min-h-screen relative overflow-hidden" style={{
      background: 'linear-gradient(135deg, #000000 0%, #0a0a0a 25%, #1a0a1a 50%, #2a0a2a 75%, #000000 100%)'
    }}>
      <FeedHeader profile={profile} />

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Banner e Informações do Perfil */}
        <div className="bg-gray-800 rounded-lg overflow-hidden mb-6">
          <ProfileBanner profile={profile} isOwnProfile={isOwnProfile} />
          <ProfileInfo profile={profile} currentUserId={user.id} />
        </div>

        {/* Conteúdo com Navegação e Posts */}
        <ProfileContent userId={profileId} isOwnProfile={isOwnProfile} />

        {/* Botão Flutuante de Ação */}
        <FloatingActionButton isOwnProfile={isOwnProfile} />
      </div>
    </div>
  )
}
