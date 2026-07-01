# Trechos de Código - Registro de Software INPI

## AUTENTICAÇÃO

### NOME DO ARQUIVO
app/auth/login/page.tsx

### TRECHO EXTRAÍDO
```ts
"use client"

import type React from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error
      router.push("/home")
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Erro ao fazer login")
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      <form onSubmit={handleLogin} className="space-y-6">
        <div>
          <Label htmlFor="email">E-mail</Label>
          <Input
            id="email"
            type="email"
            placeholder="seu@email.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="password">Senha</Label>
          <Input
            id="password"
            type="password"
            placeholder="Sua senha"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error && (
          <div className="text-red-400 text-sm text-center">
            {error}
          </div>
        )}
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Entrando..." : "Entrar"}
        </Button>
      </form>
    </div>
  )
}
```

### NOME DO ARQUIVO
app/auth/register/page.tsx

### TRECHO EXTRAÍDO
```ts
"use client"

import type React from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useRouter, useSearchParams } from "next/navigation"
import { useState, useEffect } from "react"

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  })
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const accountType = searchParams.get("type") || "personal"

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          emailRedirectTo: ***CENSURADO***,
          data: {
            full_name: formData.fullName,
            account_type: accountType,
          },
        },
      })

      if (error) throw error
      router.push("/auth/check-email")
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Erro ao criar conta")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleRegister} className="space-y-6">
      <div>
        <Label htmlFor="fullName">
          {accountType === "company" ? "Nome da empresa" : "Nome completo"}
        </Label>
        <Input
          id="fullName"
          type="text"
          required
          value={formData.fullName}
          onChange={(e) => setFormData((prev) => ({ ...prev, fullName: e.target.value }))}
        />
      </div>
      <div>
        <Label htmlFor="email">E-mail</Label>
        <Input
          id="email"
          type="email"
          required
          value={formData.email}
          onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
        />
      </div>
      <div>
        <Label htmlFor="password">Senha</Label>
        <Input
          id="password"
          type="password"
          required
          value={formData.password}
          onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
        />
      </div>
      {error && <div className="text-red-400 text-sm">{error}</div>}
      <Button type="submit" disabled={isLoading}>
        {isLoading ? "Criando conta..." : "Cadastrar"}
      </Button>
    </form>
  )
}
```

### NOME DO ARQUIVO
lib/supabase/middleware.ts

### TRECHO EXTRAÍDO
```ts
import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    ***CENSURADO***,
    ***CENSURADO***,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) => 
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    },
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (
    request.nextUrl.pathname !== "/" &&
    !user &&
    !request.nextUrl.pathname.startsWith("/login") &&
    !request.nextUrl.pathname.startsWith("/auth")
  ) {
    const url = request.nextUrl.clone()
    url.pathname = "/auth/login"
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}
```

---

## COMPONENTES REACT

### NOME DO ARQUIVO
components/feed/posts-feed.tsx

### TRECHO EXTRAÍDO
```ts
"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Heart, MessageCircle, Share, MoreHorizontal, Trash2 } from "lucide-react"
import { usePosts } from "@/hooks/use-posts"
import { Post } from "@/lib/types"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"

interface PostsFeedProps {
  userId?: string
}

export function PostsFeed({ userId }: PostsFeedProps) {
  const { posts, loading, toggleLike, deletePost } = usePosts(userId)
  const [likingPosts, setLikingPosts] = useState<Set<string>>(new Set())
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const getCurrentUser = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      setCurrentUserId(user?.id || null)
    }
    getCurrentUser()
  }, [])

  const handleLike = async (postId: string) => {
    if (likingPosts.has(postId)) return
    
    setLikingPosts(prev => new Set(prev).add(postId))
    try {
      await toggleLike(postId)
    } finally {
      setLikingPosts(prev => {
        const newSet = new Set(prev)
        newSet.delete(postId)
        return newSet
      })
    }
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)
    
    if (diffInSeconds < 60) return 'agora'
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}d`
    return date.toLocaleDateString('pt-BR')
  }

  return (
    <div className="space-y-6">
      {posts.map((post) => (
        <div key={post.id} className="bg-gray-900 rounded-lg border border-gray-800 mb-6">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <Avatar className="w-10 h-10">
                <AvatarImage src={post.author?.avatar_url || "/placeholder.svg"} />
                <AvatarFallback className="bg-purple-600 text-white">
                  {post.author?.full_name?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="text-white font-medium">
                  {post.author?.full_name || post.author?.company_name || "Usuário"}
                </h3>
                <span className="text-gray-400 text-sm">{formatTimeAgo(post.created_at)}</span>
              </div>
            </div>
          </div>
          <div className="px-4 pb-4">
            <p className="text-white leading-relaxed mb-4">{post.content}</p>
            {post.image_url && (
              <img 
                src={post.image_url} 
                alt="Post content" 
                className="w-full h-auto max-h-96 object-cover rounded-lg"
              />
            )}
          </div>
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-800">
            <div className="flex items-center gap-6">
              <Button 
                variant="ghost" 
                size="sm" 
                className={post.is_liked ? 'text-red-400' : 'text-gray-400'}
                onClick={() => handleLike(post.id)}
              >
                <Heart className={`w-4 h-4 ${post.is_liked ? 'fill-current' : ''}`} />
                {post.likes_count}
              </Button>
              <Button variant="ghost" size="sm" className="text-gray-400">
                <MessageCircle className="w-4 h-4" />
                {post.comments_count || 0}
              </Button>
              <Button variant="ghost" size="sm" className="text-gray-400">
                <Share className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
```

### NOME DO ARQUIVO
components/feed/create-post.tsx

### TRECHO EXTRAÍDO
```ts
"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { usePosts } from "@/hooks/use-posts"
import { Profile } from "@/lib/types"
import { Image, Send, Type } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { ImageUpload } from "@/components/ui/image-upload"

interface CreatePostProps {
  profile: Profile
  userId: string
}

export function CreatePost({ profile, userId }: CreatePostProps) {
  const [content, setContent] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [postType, setPostType] = useState<'text' | 'image'>('text')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  
  const { createPost, refetch } = usePosts(userId)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!content.trim()) {
      toast({
        title: "Erro",
        description: "Por favor, escreva algo antes de publicar",
        variant: "destructive"
      })
      return
    }

    if (postType === 'image' && !imageUrl) {
      toast({
        title: "Erro",
        description: "Por favor, selecione uma imagem",
        variant: "destructive"
      })
      return
    }

    setIsSubmitting(true)
    
    try {
      await createPost({
        content: content.trim(),
        image_url: postType === 'image' ? imageUrl : undefined,
        post_type: 'post'
      })

      toast({
        title: "Sucesso",
        description: "Post criado com sucesso!"
      })

      setContent("")
      setImageUrl("")
      setPostType('text')
      setIsExpanded(false)
      refetch()
    } catch (error) {
      console.error('Erro ao criar post:', error)
      toast({
        title: "Erro",
        description: "Não foi possível criar o post",
        variant: "destructive"
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="bg-gray-900 border-gray-800 mb-6">
      <CardContent className="p-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-3">
            <Avatar className="w-10 h-10">
              <AvatarImage src={profile.avatar_url || "/placeholder.svg"} />
              <AvatarFallback className="bg-purple-600 text-white">
                {profile.full_name?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <Textarea
                placeholder="O que você está pensando?"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[120px] bg-gray-800 border-gray-700 text-white"
                maxLength={2000}
              />
            </div>
          </div>
          {postType === 'image' && (
            <ImageUpload
              currentImageUrl={imageUrl}
              onImageUpload={setImageUrl}
              type="post"
            />
          )}
          <div className="flex justify-end gap-3">
            <Button
              type="submit"
              disabled={isSubmitting || !content.trim()}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              <Send className="w-4 h-4 mr-2" />
              Publicar
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
```

### NOME DO ARQUIVO
components/chat/chat-interface.tsx

### TRECHO EXTRAÍDO
```ts
"use client"

import { useState } from "react"
import { ConversationsList } from "./conversations-list"
import { ChatWindow } from "./chat-window"

interface ChatInterfaceProps {
  currentUserId: string
}

export function ChatInterface({ currentUserId }: ChatInterfaceProps) {
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null)

  return (
    <div className="h-full flex">
      <div className="w-96 bg-gray-900 border-r border-gray-800 flex-shrink-0">
        <ConversationsList
          currentUserId={currentUserId}
          selectedConversation={selectedConversation}
          onSelectConversation={setSelectedConversation}
        />
      </div>
      <div className="flex-1 bg-black min-w-0">
        {selectedConversation ? (
          <ChatWindow conversationId={selectedConversation} currentUserId={currentUserId} />
        ) : (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <h3 className="text-white text-lg font-medium mb-2">Selecione uma conversa</h3>
              <p className="text-gray-400 text-sm">Escolha uma conversa da lista para começar a conversar</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
```

---

## ROTAS NEXT.JS

### NOME DO ARQUIVO
app/home/page.tsx

### TRECHO EXTRAÍDO
```ts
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

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  if (!profile) {
    redirect("/auth/register")
  }

  return (
    <div className="min-h-screen relative">
      <FeedHeader profile={profile} />
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <StoriesSection userId={user.id} />
            <CreatePost profile={profile} userId={user.id} />
            <PostsFeed userId={user.id} />
          </div>
          <div className="lg:col-span-1">
            <Sidebar userId={user.id} />
          </div>
        </div>
      </div>
    </div>
  )
}
```

### NOME DO ARQUIVO
app/profile/page.tsx

### TRECHO EXTRAÍDO
```ts
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { FeedHeader } from "@/components/feed/feed-header"
import { ProfileBanner } from "@/components/profile/profile-banner"
import { ProfileInfo } from "@/components/profile/profile-info"
import { ProfileContent } from "@/components/profile/profile-content"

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

  const profileId = searchParams.profileId || searchParams.id || user.id
  const isOwnProfile = profileId === user.id

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", profileId)
    .single()

  if (!profile) {
    redirect("/auth/register")
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      <FeedHeader profile={profile} />
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="bg-gray-800 rounded-lg overflow-hidden mb-6">
          <ProfileBanner profile={profile} isOwnProfile={isOwnProfile} />
          <ProfileInfo profile={profile} currentUserId={user.id} />
        </div>
        <ProfileContent userId={profileId} isOwnProfile={isOwnProfile} />
      </div>
    </div>
  )
}
```

### NOME DO ARQUIVO
app/chat/page.tsx

### TRECHO EXTRAÍDO
```ts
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

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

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
```

### NOME DO ARQUIVO
middleware.ts

### TRECHO EXTRAÍDO
```ts
import { updateSession } from "@/lib/supabase/middleware"
import type { NextRequest } from "next/server"

export async function middleware(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
```

---

## LÓGICA DO FEED, PERFIL E CHAT

### NOME DO ARQUIVO
hooks/use-posts.ts

### TRECHO EXTRAÍDO
```ts
"use client"

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Post, CreatePostData, Like } from '@/lib/types'
import { useToast } from '@/hooks/use-toast'
import { eventManager, EVENTS } from '@/lib/events'

export function usePosts(userId?: string) {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const supabase = createClient()
  const { toast } = useToast()

  const fetchPosts = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          author:profiles(*),
          likes(user_id),
          comments(id)
        `)
        .order('created_at', { ascending: false })
        .limit(20)

      if (error) throw error

      const processedPosts = data?.map(post => ({
        ...post,
        is_liked: userId ? post.likes?.some((like: Like) => like.user_id === userId) : false,
        comments_count: post.comments?.length || 0
      })) || []

      setPosts(processedPosts)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar posts')
      toast({
        title: "Erro",
        description: "Não foi possível carregar os posts",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const createPost = async (data: CreatePostData) => {
    if (!userId) {
      toast({
        title: "Erro",
        description: "Você precisa estar logado para criar um post",
        variant: "destructive"
      })
      return
    }

    setLoading(true)
    setError(null)
    
    try {
      const insertData = {
        author_id: userId,
        content: data.content,
        image_url: data.image_url,
        post_type: data.post_type || 'post'
      }
      
      const { data: post, error } = await supabase
        .from('posts')
        .insert(insertData)
        .select(`
          *,
          author:profiles(*)
        `)
        .single()

      if (error) throw error

      toast({
        title: "Sucesso",
        description: "Post criado com sucesso!"
      })

      setPosts(prev => [post, ...prev])
      eventManager.emit(EVENTS.POST_CREATED, post)
      
      return post
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao criar post'
      setError(errorMessage)
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive"
      })
      throw err
    } finally {
      setLoading(false)
    }
  }

  const toggleLike = async (postId: string) => {
    if (!userId) {
      toast({
        title: "Erro",
        description: "Você precisa estar logado para curtir posts",
        variant: "destructive"
      })
      return
    }

    try {
      const { data: existingLike } = await supabase
        .from('likes')
        .select('id')
        .eq('post_id', postId)
        .eq('user_id', userId)
        .single()

      if (existingLike) {
        await supabase
          .from('likes')
          .delete()
          .eq('post_id', postId)
          .eq('user_id', userId)

        setPosts(prev => prev.map(post => 
          post.id === postId 
            ? { ...post, likes_count: post.likes_count - 1, is_liked: false }
            : post
        ))
      } else {
        await supabase
          .from('likes')
          .insert({
            post_id: postId,
            user_id: userId
          })

        setPosts(prev => prev.map(post => 
          post.id === postId 
            ? { ...post, likes_count: post.likes_count + 1, is_liked: true }
            : post
        ))
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao curtir post'
      setError(errorMessage)
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive"
      })
      throw err
    }
  }

  useEffect(() => {
    fetchPosts()
  }, [userId])

  return {
    posts,
    loading,
    error,
    createPost,
    toggleLike,
    deletePost,
    refetch: fetchPosts
  }
}
```

### NOME DO ARQUIVO
hooks/use-chat.ts

### TRECHO EXTRAÍDO
```ts
"use client"

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useToast } from '@/hooks/use-toast'

export interface Message {
  id: string
  conversation_id: string
  sender_id: string
  content: string
  message_type: 'text' | 'image' | 'file'
  file_url?: string
  is_read: boolean
  created_at: string
  sender?: {
    id: string
    full_name?: string
    company_name?: string
    account_type: string
    avatar_url?: string
  }
}

export interface Conversation {
  id: string
  participant_1_id: string
  participant_2_id: string
  last_message_id?: string
  last_message_at?: string
  created_at: string
  updated_at: string
  other_participant?: any
  unread_count?: number
}

export function useChat(userId?: string) {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const supabase = createClient()
  const { toast } = useToast()

  const fetchConversations = async () => {
    if (!userId) return
    
    setLoading(true)
    setError(null)
    
    try {
      const { data, error } = await supabase
        .from('conversations')
        .select(`
          *,
          participant_1:profiles!conversations_participant_1_id_fkey(*),
          participant_2:profiles!conversations_participant_2_id_fkey(*),
          last_message:messages(*)
        `)
        .or(`participant_1_id.eq.${userId},participant_2_id.eq.${userId}`)
        .order('last_message_at', { ascending: false, nullsFirst: false })

      if (error) throw error

      const processedConversations = await Promise.all(
        (data || []).map(async (conv) => {
          const otherParticipant = conv.participant_1_id === userId 
            ? conv.participant_2 
            : conv.participant_1
          
          const { count: unreadCount } = await supabase
            .from('messages')
            .select('*', { count: 'exact', head: true })
            .eq('conversation_id', conv.id)
            .neq('sender_id', userId)
            .eq('is_read', false)
          
          return {
            ...conv,
            other_participant: otherParticipant,
            unread_count: unreadCount || 0
          }
        })
      )

      setConversations(processedConversations)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar conversas')
    } finally {
      setLoading(false)
    }
  }

  const fetchMessages = async (conversationId: string) => {
    setLoading(true)
    setError(null)
    
    try {
      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          sender:profiles!messages_sender_id_fkey(*)
        `)
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: false })
        .limit(20)

      if (error) throw error
      setMessages((data || []).reverse())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar mensagens')
    } finally {
      setLoading(false)
    }
  }

  const sendMessage = async (data: { conversation_id: string; content: string }) => {
    if (!userId) return
    
    setLoading(true)
    setError(null)
    
    try {
      const { data: message, error: messageError } = await supabase
        .from('messages')
        .insert({
          conversation_id: data.conversation_id,
          sender_id: userId,
          content: data.content,
          message_type: 'text'
        })
        .select(`
          *,
          sender:profiles!messages_sender_id_fkey(*)
        `)
        .single()

      if (messageError) throw messageError

      await supabase
        .from('conversations')
        .update({
          last_message_id: message.id,
          last_message_at: message.created_at,
          updated_at: new Date().toISOString()
        })
        .eq('id', data.conversation_id)

      setMessages(prev => [...prev, message])
      await fetchConversations()
      
      return message
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao enviar mensagem'
      setError(errorMessage)
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive"
      })
      throw err
    } finally {
      setLoading(false)
    }
  }

  const setupRealtime = (conversationId: string) => {
    const channelName = `messages-${conversationId}-${Date.now()}`
    
    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`
        },
        async (payload) => {
          const newMessage = payload.new as Message
          
          if (newMessage.sender_id === userId) {
            return
          }
          
          const { data: fullMessage } = await supabase
            .from('messages')
            .select(`
              *,
              sender:profiles!messages_sender_id_fkey(*)
            `)
            .eq('id', newMessage.id)
            .single()
          
          if (fullMessage) {
            setMessages(prev => {
              if (prev.some(msg => msg.id === newMessage.id)) {
                return prev
              }
              return [...prev, fullMessage]
            })
            fetchConversations()
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }

  useEffect(() => {
    if (userId) {
      fetchConversations()
    }
  }, [userId])

  return {
    conversations,
    messages,
    loading,
    error,
    fetchConversations,
    fetchMessages,
    sendMessage,
    setupRealtime
  }
}
```

---

## MANIPULAÇÃO DE BANCO (SUPABASE)

### NOME DO ARQUIVO
lib/supabase/client.ts

### TRECHO EXTRAÍDO
```ts
import { createBrowserClient } from "@supabase/ssr"

export function createClient() {
  return createBrowserClient(
    ***CENSURADO***,
    ***CENSURADO***
  )
}
```

### NOME DO ARQUIVO
lib/supabase/server.ts

### TRECHO EXTRAÍDO
```ts
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    ***CENSURADO***,
    ***CENSURADO***,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => 
              cookieStore.set(name, value, options)
            )
          } catch {
            // The "setAll" method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    },
  )
}
```

### NOME DO ARQUIVO
hooks/use-posts.ts (exemplo de queries)

### TRECHO EXTRAÍDO
```ts
// Exemplo de query SELECT com joins
const { data, error } = await supabase
  .from('posts')
  .select(`
    *,
    author:profiles(*),
    likes(user_id),
    comments(id)
  `)
  .order('created_at', { ascending: false })
  .limit(20)

// Exemplo de INSERT
const { data: post, error } = await supabase
  .from('posts')
  .insert({
    author_id: userId,
    content: data.content,
    image_url: data.image_url,
    post_type: data.post_type || 'post'
  })
  .select(`
    *,
    author:profiles(*)
  `)
  .single()

// Exemplo de DELETE
const { error } = await supabase
  .from('posts')
  .delete()
  .eq('id', postId)
  .eq('author_id', userId)

// Exemplo de UPDATE
const { error } = await supabase
  .from('conversations')
  .update({
    last_message_id: message.id,
    last_message_at: message.created_at,
    updated_at: new Date().toISOString()
  })
  .eq('id', conversationId)
```

---

## UPLOAD DE IMAGENS

### NOME DO ARQUIVO
components/ui/image-upload.tsx

### TRECHO EXTRAÍDO
```ts
"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Camera, Upload, X, Edit3 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { createClient } from "@/lib/supabase/client"

interface ImageUploadProps {
  currentImageUrl?: string
  onImageUpload: (imageUrl: string) => void
  type: 'avatar' | 'banner' | 'post'
  disabled?: boolean
}

export function ImageUpload({ currentImageUrl, onImageUpload, type, disabled }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()
  const supabase = createClient()

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Erro",
        description: "Por favor, selecione apenas arquivos de imagem",
        variant: "destructive"
      })
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Erro",
        description: "A imagem deve ter no máximo 5MB",
        variant: "destructive"
      })
      return
    }

    setSelectedFile(file)
  }

  const uploadImage = async (file: File) => {
    setUploading(true)
    
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      if (userError || !user) {
        throw new Error('Usuário não autenticado')
      }

      const fileExt = file.name.split('.').pop()
      const fileName = `${type}_${Date.now()}.${fileExt}`
      const filePath = `${user.id}/${fileName}`

      const { data, error: uploadError } = await supabase.storage
        .from('profile-images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        })

      if (uploadError) {
        throw uploadError
      }

      const { data: { publicUrl } } = supabase.storage
        .from('profile-images')
        .getPublicUrl(filePath)

      onImageUpload(publicUrl)
      
      toast({
        title: "Sucesso",
        description: `${type === 'avatar' ? 'Foto do perfil' : type === 'banner' ? 'Foto da capa' : 'Imagem do post'} atualizada com sucesso!`
      })
      
    } catch (error) {
      console.error('Erro no upload:', error)
      toast({
        title: "Erro",
        description: "Não foi possível fazer o upload da imagem. Tente novamente.",
        variant: "destructive"
      })
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
        disabled={disabled || uploading}
      />
      
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => fileInputRef.current?.click()}
        disabled={disabled || uploading}
      >
        {uploading ? (
          <>
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
            Enviando...
          </>
        ) : (
          <>
            <Edit3 className="w-4 h-4 mr-2" />
            {type === 'avatar' ? 'Editar foto' : type === 'banner' ? 'Editar capa' : 'Adicionar imagem'}
          </>
        )}
      </Button>
    </>
  )
}
```

---

## TIPOS E INTERFACES

### NOME DO ARQUIVO
lib/types.ts

### TRECHO EXTRAÍDO
```ts
export interface Profile {
  id: string
  email: string
  account_type: 'personal' | 'company'
  full_name?: string
  bio?: string
  location?: string
  phone?: string
  company_name?: string
  cnpj?: string
  business_area?: string
  company_description?: string
  avatar_url?: string
  banner_url?: string
  website_url?: string
  linkedin_url?: string
  github_url?: string
  created_at: string
  updated_at: string
}

export interface Post {
  id: string
  author_id: string
  content: string
  image_url?: string
  post_type: 'post' | 'job_share' | 'achievement'
  is_job_post: boolean
  likes_count: number
  comments_count: number
  shares_count: number
  created_at: string
  updated_at: string
  author?: Profile
  is_liked?: boolean
}

export interface Message {
  id: string
  conversation_id: string
  sender_id: string
  content: string
  message_type: 'text' | 'image' | 'file'
  file_url?: string
  is_read: boolean
  read_at?: string
  created_at: string
  sender?: Profile
}

export interface Conversation {
  id: string
  participant_1_id: string
  participant_2_id: string
  last_message_id?: string
  last_message_at?: string
  created_at: string
  updated_at: string
  participant_1?: Profile
  participant_2?: Profile
  last_message?: Message
}

export interface CreatePostData {
  content: string
  image_url?: string
  post_type?: 'post' | 'job_share' | 'achievement'
  is_job_post?: boolean
}
```

---

## LAYOUT E CONFIGURAÇÃO

### NOME DO ARQUIVO
app/layout.tsx

### TRECHO EXTRAÍDO
```ts
import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { Analytics } from '@vercel/analytics/next'
import { Toaster } from '@/components/ui/toaster'
import '../styles/globals.css'

export const metadata: Metadata = {
  title: 'Prolink',
  description: 'Rede social profissional Prolink',
  generator: 'v0.app',
  icons: {
    icon: '/prolink-favicon.png',
    shortcut: '/prolink-favicon.png',
    apple: '/prolink-favicon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        {children}
        <Analytics />
        <Toaster />
      </body>
    </html>
  )
}
```


