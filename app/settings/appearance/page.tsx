"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function AppearanceSettingsPage() {
  const router = useRouter()

  useEffect(() => {
    // Redirecionar para as configurações de perfil já que aparência está desativada
    router.push("/settings/profile")
  }, [router])

  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="text-white">Redirecionando...</div>
    </div>
  )
}