"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export function BackButton() {
  const router = useRouter()

  return (
    <Button
      onClick={() => router.back()}
      variant="ghost"
      size="sm"
      className="text-gray-400 hover:text-white hover:bg-gray-800/50"
    >
      <ArrowLeft className="w-4 h-4 mr-2" />
      Voltar
    </Button>
  )
}
