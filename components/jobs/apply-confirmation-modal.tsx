"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Briefcase, User, MapPin } from "lucide-react"

interface ApplyConfirmationModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: (coverLetter?: string) => void
  jobTitle: string
  companyName: string
  location?: string
  isApplying: boolean
}

export function ApplyConfirmationModal({
  open,
  onOpenChange,
  onConfirm,
  jobTitle,
  companyName,
  location,
  isApplying
}: ApplyConfirmationModalProps) {
  const [coverLetter, setCoverLetter] = useState("")

  const handleConfirm = () => {
    onConfirm(coverLetter.trim() || undefined)
    setCoverLetter("") // Limpar o campo após confirmação
  }

  const handleCancel = () => {
    onOpenChange(false)
    setCoverLetter("") // Limpar o campo ao cancelar
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-gray-900 border-gray-700">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-purple-400" />
            Confirmar Candidatura
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Você está prestes a se candidatar a esta vaga. Confirme os detalhes abaixo:
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Informações da Vaga */}
          <div className="bg-gray-800/50 rounded-lg p-4 space-y-2">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-purple-400" />
              <span className="text-white font-medium">{jobTitle}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-300">
              <span className="text-sm">{companyName}</span>
              {location && (
                <>
                  <span className="text-gray-500">•</span>
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    <span className="text-sm">{location}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Campo de Carta de Apresentação (Opcional) */}
          <div className="space-y-2">
            <Label htmlFor="cover-letter" className="text-white">
              Carta de Apresentação (Opcional)
            </Label>
            <Textarea
              id="cover-letter"
              placeholder="Conte-nos por que você é o candidato ideal para esta vaga..."
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              className="bg-gray-800 border-gray-600 text-white placeholder-gray-400 min-h-[100px]"
              maxLength={1000}
            />
            <p className="text-xs text-gray-500">
              {coverLetter.length}/1000 caracteres
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={handleCancel}
            disabled={isApplying}
            className="border-gray-600 text-gray-300 hover:bg-gray-800"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={isApplying}
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            {isApplying ? "Candidatando..." : "Confirmar Candidatura"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
