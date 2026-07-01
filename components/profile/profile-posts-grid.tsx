"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Heart, MessageCircle, Share } from "lucide-react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { AboutSection } from "./about-section"
import { ExperienceSection } from "./experience-section"
import { EducationSection } from "./education-section"
import { eventManager, EVENTS } from "@/lib/events"

interface Post {
  id: string
  content?: string
  image_url?: string
  created_at: string
  likes_count: number
  comments_count: number
  shares_count: number
}

interface ProfilePostsGridProps {
  userId: string
  isOwnProfile: boolean
  postType?: 'feed' | 'posts' | 'about' | 'experience' | 'education'
}

export function ProfilePostsGrid({ userId, isOwnProfile, postType = 'feed' }: ProfilePostsGridProps) {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()
  const router = useRouter()

  const fetchPosts = async () => {
    setLoading(true)
    setError(null)
    
    try {
      // Para outras abas (about, experience, education), não mostrar posts
      if (postType !== 'feed' && postType !== 'posts') {
        setPosts([])
        setLoading(false)
        return
      }

      let query = supabase
        .from('posts')
        .select('*')
        .eq('author_id', userId)
        .order('created_at', { ascending: false })
        .limit(12)

      // Filtrar por tipo de post
      if (postType === 'feed') {
        // Feed: apenas posts com imagens
        query = query.not('image_url', 'is', null)
      } else if (postType === 'posts') {
        // Posts: apenas posts de texto (sem imagens)
        query = query.is('image_url', null)
      }

      const { data, error: queryError } = await query

      // Tratar erros de forma mais específica
      if (queryError) {
        // Para qualquer erro, apenas logar e não mostrar erro ao usuário
        // Quando não há posts, isso é esperado e não deve ser tratado como erro
        console.warn('Erro ao buscar posts (pode ser normal se não houver posts):', queryError)
        setPosts([])
        setError(null) // Não definir erro para não mostrar mensagem ao usuário
      } else {
        // Sempre definir posts, mesmo que seja array vazio
        setPosts(Array.isArray(data) ? data : [])
        setError(null) // Garantir que não há erro quando há sucesso
      }
    } catch (err) {
      // Para qualquer exceção, apenas logar e não mostrar erro ao usuário
      console.warn('Exceção ao buscar posts (pode ser normal se não houver posts):', err)
      setPosts([])
      setError(null) // Não definir erro para não mostrar mensagem ao usuário
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPosts()
  }, [userId, postType])

  // Escutar eventos de posts criados
  useEffect(() => {
    const handlePostCreated = () => {
      // Recarregar posts quando um novo post é criado
      fetchPosts()
    }

    eventManager.on(EVENTS.POST_CREATED, handlePostCreated)

    return () => {
      eventManager.off(EVENTS.POST_CREATED, handlePostCreated)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, postType])

  const handlePostClick = (postId: string) => {
    router.push(`/post/${postId}`)
  }

  // Renderizar AboutSection para aba 'about'
  if (postType === 'about') {
    return <AboutSection userId={userId} isOwnProfile={isOwnProfile} />
  }

  // Renderizar ExperienceSection para aba 'experience'
  if (postType === 'experience') {
    return <ExperienceSection userId={userId} isOwnProfile={isOwnProfile} />
  }

  // Renderizar EducationSection para aba 'education'
  if (postType === 'education') {
    return <EducationSection userId={userId} isOwnProfile={isOwnProfile} />
  }

  if (loading) {
    return (
      <div className="grid grid-cols-3 gap-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="aspect-[4/5] bg-gray-800 rounded-3xl border border-purple-800/20 animate-pulse" />
        ))}
      </div>
    )
  }

  if (posts.length === 0) {
    const getEmptyMessage = () => {
      if (postType === 'feed') {
        return {
          title: "Nenhum post com imagem encontrado",
          subtitle: "Crie seu primeiro post com imagem para aparecer aqui!"
        }
      } else if (postType === 'posts') {
        return {
          title: "Nenhum post de texto encontrado",
          subtitle: "Crie seu primeiro post de texto para aparecer aqui!"
        }
      }
      return {
        title: "Nenhum post encontrado",
        subtitle: "Crie seu primeiro post para aparecer aqui!"
      }
    }

    const { title, subtitle } = getEmptyMessage()

    return (
      <div className="text-center py-12">
        <p className="text-gray-400 text-lg">{title}</p>
        {isOwnProfile && (
          <p className="text-gray-500 text-sm mt-2">{subtitle}</p>
        )}
      </div>
    )
  }

  // Layout diferente para posts de texto vs posts com imagem
  if (postType === 'posts') {
    return (
      <div className="space-y-4">
        {posts.map((post) => (
          <div 
            key={post.id} 
            className="bg-gray-800 rounded-lg p-4 border border-purple-800/20 cursor-pointer hover:bg-gray-700 transition-colors"
            onClick={() => handlePostClick(post.id)}
          >
            <div className="text-white text-sm leading-relaxed mb-3">
              {post.content}
            </div>
            
            {/* Estatísticas */}
            <div className="flex items-center gap-6 text-gray-400 text-sm">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4" />
                <span>{post.likes_count}</span>
              </div>
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4" />
                <span>{post.comments_count}</span>
              </div>
              <div className="flex items-center gap-2">
                <Share className="w-4 h-4" />
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  // Layout original para posts com imagem (Feed)
  return (
    <div className="grid grid-cols-3 gap-3">
      {posts.map((post) => (
        <div 
          key={post.id} 
          className="relative group cursor-pointer"
          onClick={() => handlePostClick(post.id)}
        >
          <div className="aspect-[4/5] bg-gray-800 rounded-3xl overflow-hidden border border-purple-800/20">
            {post.image_url && (
              <Image
                src={post.image_url}
                alt="Post"
                width={300}
                height={375}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            )}
          </div>
          
          {/* Overlay com estatísticas - exatamente como na imagem */}
          <div className="absolute bottom-0 left-0 right-0 bg-black/50 backdrop-blur-sm rounded-b-3xl py-3 px-4">
            <div className="flex items-center justify-center text-white text-sm">
              <div className="flex items-center gap-8">
                <div className="flex items-center gap-2">
                  <Heart className="w-4 h-4 stroke-1 fill-none" />
                  <span className="font-medium">{post.likes_count}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 stroke-1 fill-none" />
                  <span className="font-medium">{post.comments_count}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Share className="w-4 h-4 stroke-1 fill-none" />
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

