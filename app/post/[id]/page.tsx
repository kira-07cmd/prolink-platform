import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { ArrowLeft, Heart, MessageCircle, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import Image from "next/image"
import { BackButton } from "./back-button"
import { PostDetailsWrapper } from "./post-details-wrapper"

interface PostPageProps {
  params: { id: string }
}

export default async function PostPage({ params }: PostPageProps) {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  // Buscar o post
  const { data: post, error: postError } = await supabase
    .from("posts")
    .select(`
      *,
      profiles!posts_author_id_fkey (
        id,
        full_name,
        company_name,
        account_type,
        avatar_url
      )
    `)
    .eq("id", params.id)
    .single()

  if (postError || !post) {
    redirect("/profile")
  }

  // Buscar contagem de comentários
  const { count: commentsCount } = await supabase
    .from("comments")
    .select("*", { count: "exact", head: true })
    .eq("post_id", params.id)


  const displayName = post.profiles?.account_type === "company" 
    ? post.profiles.company_name 
    : post.profiles?.full_name

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('pt-BR', {
      day: 'numeric',
      month: 'long'
    })
  }

  return (
    <div className="min-h-screen relative overflow-hidden" style={{
      background: 'linear-gradient(135deg, #000000 0%, #0a0a0a 25%, #1a0a1a 50%, #2a0a2a 75%, #000000 100%)'
    }}>
      {/* Header com botão voltar */}
      <div className="flex items-center gap-4 p-4">
        <BackButton />
      </div>

      <div className="max-w-2xl mx-auto px-4 pb-20">
        {/* Post Principal */}
        <div className="bg-gray-800 rounded-2xl overflow-hidden mb-6">
          {/* Imagem do Post */}
          {post.image_url && (
            <div className="relative w-full" style={{ height: 'calc(100vh - 200px)', minHeight: '500px' }}>
              <Image
                src={post.image_url}
                alt="Post"
                fill
                className="object-contain"
                priority
              />
            </div>
          )}

          {/* Conteúdo do Post */}
          <div className="p-6">
            {/* Caption e Data */}
            <div className="mb-4">
              <p className="text-white text-lg mb-2">{post.content}</p>
              <p className="text-gray-400 text-sm">{formatDate(post.created_at)}</p>
            </div>

            {/* Botões de Interação */}
            <PostDetailsWrapper
              postId={params.id}
              userId={user.id}
              initialLikesCount={post.likes_count || 0}
              initialSharesCount={post.shares_count || 0}
              initialCommentsCount={commentsCount || 0}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
