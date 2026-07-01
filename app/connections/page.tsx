import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { FeedHeader } from "@/components/feed/feed-header"
import { ConnectionsList } from "@/components/connections/connections-list"

export default async function ConnectionsPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (!profile) {
    redirect("/auth/register")
  }

  return (
    <div className="min-h-screen relative overflow-hidden" style={{
      background: 'linear-gradient(135deg, #000000 0%, #0a0a0a 25%, #1a0a1a 50%, #2a0a2a 75%, #000000 100%)'
    }}>
      <FeedHeader profile={profile} />
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-white mb-2">Conexões</h1>
          <p className="text-gray-400">Gerencie suas conexões profissionais</p>
        </div>
        <ConnectionsList userId={user.id} />
      </div>
    </div>
  )
}
