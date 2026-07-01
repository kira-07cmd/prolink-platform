"use client"

import { createClient } from "@/lib/supabase/client"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { Home, Briefcase, MessageCircle, Users, Search, Building2, User } from "lucide-react"

interface Profile {
  id: string
  full_name?: string
  company_name?: string
  avatar_url?: string
  account_type: string
}

interface FeedHeaderProps {
  profile: Profile
}

export function FeedHeader({ profile }: FeedHeaderProps) {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null)
  const [currentUserProfile, setCurrentUserProfile] = useState<Profile | null>(null)

  // Buscar perfil do usuário logado
  useEffect(() => {
    const fetchCurrentUserProfile = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()
        if (profileData) {
          setCurrentUserProfile(profileData)
        }
      }
    }
    fetchCurrentUserProfile()
  }, [])

  const displayProfile = currentUserProfile || profile
  const displayName = displayProfile.account_type === "company" ? displayProfile.company_name : displayProfile.full_name

  const handleSearch = async (query: string) => {
    if (query.length < 2) {
      setSearchResults([])
      setIsSearchOpen(false)
      return
    }

    const supabase = createClient()
    
    try {
      console.log('Buscando por:', query)
      
      // Usar função RPC que filtra apenas usuários com email confirmado
      const { data: results, error } = await supabase
        .rpc('search_profiles', { search_term: query })

      if (error) {
        console.error('Erro na busca:', error)
        throw error
      }

      console.log('Resultados da busca (apenas email confirmado):', results)
      setSearchResults(results || [])
      setIsSearchOpen(true)
    } catch (error) {
      console.error('Erro na busca:', error)
      setSearchResults([])
      setIsSearchOpen(false)
    }
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSearchQuery(value)
    
    // Debounce para evitar muitas requisições
    if (searchTimeout) {
      clearTimeout(searchTimeout)
    }
    const timeout = setTimeout(() => {
      handleSearch(value)
    }, 300)
    setSearchTimeout(timeout)
  }

  const handleSearchResultClick = (result: any) => {
    setSearchQuery("")
    setSearchResults([])
    setIsSearchOpen(false)
    router.push(`/profile?id=${result.id}`)
  }

  // Close search dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element
      if (!target.closest('.search-container')) {
        setIsSearchOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      // Limpar timeout ao desmontar componente
      if (searchTimeout) {
        clearTimeout(searchTimeout)
      }
    }
  }, [searchTimeout])

  return (
    <header className="bg-gray-800 border-b border-gray-700">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Search */}
          <div className="flex items-center gap-6">
            {/* Logo */}
            <Link href="/home" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <Image
                src="/prolink-logo-transp.png"
                alt="Prolink Logo"
                width={32}
                height={32}
                className="w-8 h-8"
              />
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-500 to-blue-500 bg-clip-text text-transparent">
                Prolink
              </h1>
            </Link>

            {/* Search Bar */}
            <div className="relative search-container">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white w-4 h-4" />
              <input
                type="text"
                placeholder="Buscar pessoas e empresas..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="w-64 h-8 pl-10 pr-4 bg-transparent border-b border-white/20 text-white placeholder-gray-400 focus:border-purple-400 focus:outline-none"
              />
              
              {/* Search Results Dropdown */}
              {isSearchOpen && searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-lg z-50 max-h-80 overflow-y-auto">
                  {searchResults.map((result) => (
                    <div
                      key={result.id}
                      onClick={() => handleSearchResultClick(result)}
                      className="flex items-center gap-3 p-3 hover:bg-gray-700 cursor-pointer border-b border-gray-700 last:border-b-0"
                    >
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={result.avatar_url || ""} />
                        <AvatarFallback className="bg-gray-600 text-white text-sm">
                          {result.account_type === "company" 
                            ? result.company_name?.charAt(0) || "C"
                            : result.full_name?.charAt(0) || "U"
                          }
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-white font-medium truncate">
                            {result.account_type === "company" ? result.company_name : result.full_name}
                          </p>
                          {result.account_type === "company" ? (
                            <Building2 className="w-4 h-4 text-blue-400 flex-shrink-0" />
                          ) : (
                            <User className="w-4 h-4 text-purple-400 flex-shrink-0" />
                          )}
                        </div>
                        <p className="text-gray-400 text-sm">
                          {result.account_type === "company" ? "Empresa" : "Pessoa"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <Link
              href="/home"
              className="flex items-center gap-2 text-white hover:text-purple-400 transition-colors"
            >
              <Home className="w-5 h-5" />
              Início
            </Link>
            <Link
              href="/jobs"
              className="flex items-center gap-2 text-white hover:text-purple-400 transition-colors"
            >
              <Briefcase className="w-5 h-5" />
              Vagas
            </Link>
            <Link
              href="/chat"
              className="flex items-center gap-2 text-white hover:text-purple-400 transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              Chat
            </Link>
            <Link
              href="/connections"
              className="flex items-center gap-2 text-white hover:text-purple-400 transition-colors"
            >
              <Users className="w-5 h-5" />
              Conexões
            </Link>
          </nav>

          {/* Profile */}
          <div className="flex items-center gap-4">
            <Link href="/profile" className="flex items-center focus:outline-none hover:opacity-80 transition-opacity">
              <Avatar className="w-10 h-10">
                <AvatarImage src={displayProfile.avatar_url || ""} />
                <AvatarFallback className="bg-gray-600 text-white text-base">
                  {displayName?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}
