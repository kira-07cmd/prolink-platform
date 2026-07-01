"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export function BackButton() {
  const router = useRouter()

  const handleBack = () => {
    router.back()
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleBack}
      className="text-purple-400 hover:text-purple-300"
    >
      <ArrowLeft className="w-5 h-5" />
    </Button>
  )
}
