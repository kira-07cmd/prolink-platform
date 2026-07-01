import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { FeedHeader } from "@/components/feed/feed-header"
import { StoriesSection } from "@/components/feed/stories-section"
import { CreatePost } from "@/components/feed/create-post"
import { PostsFeed } from "@/components/feed/posts-feed"
import { Sidebar } from "@/components/feed/sidebar"

export default async function FeedPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  // Get user profile
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (!profile) {
    redirect("/auth/register")
  }

  return (
    <div className="min-h-screen relative" style={{
      background: 'linear-gradient(135deg, #000000 0%, #0a0a0a 25%, #1a0a1a 50%, #2a0a2a 75%, #000000 100%)'
    }}>
      <FeedHeader profile={profile} />

      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <StoriesSection userId={user.id} />
            <CreatePost profile={profile} userId={user.id} />
            <PostsFeed userId={user.id} />
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Sidebar userId={user.id} />
          </div>
        </div>
      </div>
    </div>
  )
}
