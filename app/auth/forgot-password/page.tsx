"use client"

import type React from "react"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import ParticlesBackground from "@/components/ui/particles-background"
import Link from "next/link"
import Image from "next/image"
import { useState } from "react"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)
    setMessage(null)

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      })

      if (error) throw error

      setMessage("Instruções de recuperação enviadas para seu e-mail!")
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Erro ao enviar e-mail")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden" style={{
      background: 'linear-gradient(135deg, #000000 0%, #050505 25%, #0a050a 50%, #0f050f 75%, #000000 100%)'
    }}>
      {/* Partículas no background */}
      <ParticlesBackground />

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

          {/* Reset Password Form */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50">
            <h2 className="text-2xl font-bold text-white mb-2 text-center">Recuperar Senha</h2>
            <p className="text-gray-400 text-sm text-center mb-6">
              Digite seu email cadastrado para receber instruções de recuperação de senha.
            </p>

            <form onSubmit={handleResetPassword} className="space-y-6">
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

              {error && (
                <div className="text-red-400 text-sm text-center bg-red-900/20 p-3 rounded-lg border border-red-800/50">
                  {error}
                </div>
              )}

              {message && (
                <div className="text-green-400 text-sm text-center bg-green-900/20 p-3 rounded-lg border border-green-800/50">
                  {message}
                </div>
              )}

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3 rounded-xl transition-all duration-200"
              >
                {isLoading ? "Enviando..." : "Enviar Email"}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <Link href="/auth/login" className="text-purple-400 hover:text-purple-300 text-sm transition-colors">
                Voltar para o login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
