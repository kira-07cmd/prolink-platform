"use client"
import Link from "next/link"
import Image from "next/image"
import ParticlesBackground from "@/components/ui/particles-background"
import { User, Building2 } from "lucide-react"

export default function AccountTypePage() {
  return (
    <div className="min-h-screen relative overflow-hidden" style={{
      background: 'linear-gradient(135deg, #000000 0%, #050505 25%, #0a050a 50%, #0f050f 75%, #000000 100%)'
    }}>
      {/* Partículas no background */}
      <ParticlesBackground />

      <div className="relative z-1 flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-2xl relative" style={{ zIndex: 50 }}>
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

          {/* Account Type Selection */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white mb-4">Como você deseja usar o Prolink?</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Personal Account */}
            <Link href="/auth/register?type=personal" className="h-full">
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 hover:border-purple-500/50 transition-all duration-300 cursor-pointer group h-full flex flex-col">
                <div className="text-center flex flex-col h-full">
                  <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                    <User className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3">Conta Pessoal</h3>
                  <p className="text-gray-400 text-sm leading-relaxed flex-grow">
                    Descubra oportunidades, conecte-se com empresas e mostre seu talento ao mundo.
                  </p>
                </div>
              </div>
            </Link>

            {/* Company Account */}
            <Link href="/auth/register?type=company" className="h-full">
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 hover:border-purple-500/50 transition-all duration-300 cursor-pointer group h-full flex flex-col">
                <div className="text-center flex flex-col h-full">
                  <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                    <Building2 className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3">Conta Empresarial</h3>
                  <p className="text-gray-400 text-sm leading-relaxed flex-grow">
                    Encontre talentos, divulgue vagas e fortaleça a imagem da sua marca.
                  </p>
                </div>
              </div>
            </Link>
          </div>

          <div className="mt-8 text-center">
            <span className="text-gray-400 text-sm">Já tem uma conta? </span>
            <Link
              href="/auth/login"
              className="text-purple-400 hover:text-purple-300 text-sm font-semibold transition-colors"
            >
              Entrar
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
