import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { FeedHeader } from "@/components/feed/feed-header"
import { ChatInterface } from "@/components/chat/chat-interface"

export default async function ChatPage() {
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
    <div className="h-screen flex flex-col bg-black overflow-hidden">
      <FeedHeader profile={profile} />
      <div className="flex-1 overflow-hidden">
        <ChatInterface currentUserId={user.id} />
      </div>
    </div>
  )
}
