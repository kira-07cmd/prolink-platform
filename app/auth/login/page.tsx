"use client"

import type React from "react"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import ParticlesBackground from "@/components/ui/particles-background"
import LoadingSpinner from "@/components/ui/loading-spinner"
import Link from "next/link"
import Image from "next/image"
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
      // Se o login foi bem-sucedido, não desativa o loading
      // O loading continuará até o redirecionamento
      router.push("/home")
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Erro ao fazer login")
      setIsLoading(false) // Só desativa o loading em caso de erro
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden" style={{
      background: 'linear-gradient(135deg, #000000 0%, #050505 25%, #0a050a 50%, #0f050f 75%, #000000 100%)'
    }}>
      {/* Partículas no background */}
      <div style={{ zIndex: 1 }}>
        <ParticlesBackground />
      </div>

      {/* Overlay de carregamento */}
      {isLoading && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[9999] flex items-center justify-center">
          <div className="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 text-center max-w-sm mx-4">
            <div className="flex flex-col items-center gap-4">
              <LoadingSpinner size="lg" />
              <div className="space-y-2">
                <h3 className="text-xl font-semibold text-white">Entrando...</h3>
                <p className="text-gray-400 text-sm">Aguarde enquanto validamos suas credenciais</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="relative z-1 flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-md relative" style={{ zIndex: 50 }}>
          {/* Logo */}
          <div className="mb-8 text-center">
            <Link href="/" className="flex items-center justify-center gap-2 mb-4 hover:opacity-80 transition-opacity duration-200">
              <Image
                src="/prolink-logo-transp.png"
                alt="Prolink Logo"
                width={32}
                height={32}
                className="w-8 h-8"
              />
              <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-500 to-blue-500 bg-clip-text text-transparent">Prolink</h1>
            </Link>
          </div>

          {/* Login Form */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50">
            <h2 className="text-2xl font-bold text-white mb-6 text-center">Entrar</h2>

            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <Label htmlFor="email" className="text-gray-300">
                  E-mail
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-2 bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-purple-500"
                />
              </div>

              <div>
                <Label htmlFor="password" className="text-gray-300">
                  Senha
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Sua senha"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-2 bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-purple-500"
                />
              </div>

              {error && (
                <div className="text-red-400 text-sm text-center bg-red-900/20 p-3 rounded-lg border border-red-800/50">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3 rounded-xl transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center gap-2">
                    <LoadingSpinner size="sm" />
                    Entrando...
                  </div>
                ) : (
                  "Entrar"
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <Link
                href="/auth/forgot-password"
                className="text-purple-400 hover:text-purple-300 text-sm transition-colors"
              >
                Esqueceu sua senha?
              </Link>
            </div>

            <div className="mt-6 text-center">
              <span className="text-gray-400 text-sm">Não tem uma conta? </span>
              <Link
                href="/auth/account-type"
                className="text-purple-400 hover:text-purple-300 text-sm font-semibold transition-colors"
              >
                Criar Conta
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
