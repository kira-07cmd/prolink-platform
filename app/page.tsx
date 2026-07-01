"use client"

import { Button } from "@/components/ui/button"
import Link from "next/link"
import Image from "next/image"
import ParticlesBackground from "@/components/ui/particles-background"

export default function WelcomePage() {
  return (
    <div className="min-h-screen relative overflow-hidden" style={{
      background: 'linear-gradient(135deg, #000000 0%, #050505 25%, #0a050a 50%, #0f050f 75%, #000000 100%)'
    }}>
      {/* Partículas no background */}
      <div style={{ zIndex: 1 }}>
        <ParticlesBackground />
      </div>

      <div className="relative z-10 flex items-center justify-center min-h-screen">
        <div className="text-center max-w-2xl mx-auto p-6">
          {/* Logo */}
          <div className="mb-12">
            <div className="flex items-center justify-center gap-3 mb-6">
              <Image
                src="/prolink-logo-transp.png"
                alt="Prolink Logo"
                width={48}
                height={48}
                className="w-12 h-12"
              />
              <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-500 to-blue-500 bg-clip-text text-transparent">Prolink</h1>
            </div>
          </div>

          {/* Main Content */}
          <div className="mb-12">
            <p className="text-xl text-gray-300 leading-relaxed mb-8 text-balance">
              Conectamos talentos e oportunidades de forma inteligente. Nossa plataforma une profissionais e empresas,
              criando conexões que impulsionam carreiras e negócios.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/login">
              <Button className="w-full sm:w-auto bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold px-8 py-3 rounded-xl transition-all duration-200">
                Entrar
              </Button>
            </Link>

            <Link href="/auth/account-type">
              <Button
                variant="outline"
                className="w-full sm:w-auto border-gray-600 text-gray-300 hover:bg-gray-800/50 hover:text-white px-8 py-3 rounded-xl transition-all duration-200 bg-transparent"
              >
                Criar Conta
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}