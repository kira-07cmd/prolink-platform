"use client"

import type React from "react"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import ParticlesBackground from "@/components/ui/particles-background"
import Link from "next/link"
import Image from "next/image"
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

  useEffect(() => {
    if (!["personal", "company"].includes(accountType)) {
      router.push("/auth/account-type")
    }
  }, [accountType, router])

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
          emailRedirectTo:
            process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ||
            `${window.location.origin}/home`,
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

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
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

          {/* Register Form */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50">
            <h2 className="text-2xl font-bold text-white mb-6 text-center">Crie sua conta</h2>

            <form onSubmit={handleRegister} className="space-y-6">
              <div>
                <Label htmlFor="fullName" className="text-gray-300">
                  {accountType === "company" ? "Nome da empresa" : "Nome completo (nome e sobrenome)"}
                </Label>
                <Input
                  id="fullName"
                  type="text"
                  placeholder={accountType === "company" ? "Nome da empresa" : "Seu nome completo"}
                  required
                  value={formData.fullName}
                  onChange={(e) => handleInputChange("fullName", e.target.value)}
                  className="mt-2 bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-purple-500"
                />
              </div>

              <div>
                <Label htmlFor="email" className="text-gray-300">
                  E-mail
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  required
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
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
                  value={formData.password}
                  onChange={(e) => handleInputChange("password", e.target.value)}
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
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3 rounded-xl transition-all duration-200"
              >
                {isLoading ? "Criando conta..." : "Cadastrar"}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <span className="text-gray-400 text-sm">Já tem uma conta? </span>
              <Link
                href="/auth/login"
                className="text-purple-400 hover:text-purple-300 text-sm font-semibold transition-colors"
              >
                Já tenho uma conta
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
