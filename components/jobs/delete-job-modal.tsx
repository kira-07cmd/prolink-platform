"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertTriangle } from "lucide-react"

interface DeleteJobModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  jobTitle: string
  isDeleting: boolean
}

export function DeleteJobModal({
  open,
  onOpenChange,
  onConfirm,
  jobTitle,
  isDeleting
}: DeleteJobModalProps) {
  const [confirmText, setConfirmText] = useState("")

  const handleConfirm = () => {
    if (confirmText.toLowerCase() === "deletar") {
      onConfirm()
      setConfirmText("")
    }
  }

  const handleClose = () => {
    if (!isDeleting) {
      setConfirmText("")
      onOpenChange(false)
    }
  }

  const isConfirmDisabled = confirmText.toLowerCase() !== "deletar" || isDeleting

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px] bg-gray-900 border-gray-800">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-500" />
            </div>
            <DialogTitle className="text-white text-xl">
              Confirmar Exclusão de Vaga
            </DialogTitle>
          </div>
          <DialogDescription className="text-gray-400 pt-2">
            A vaga será removida da listagem pública e não receberá novas candidaturas.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
            <p className="text-white font-medium mb-2">
              Você está prestes a deletar a seguinte vaga:
            </p>
            <p className="text-red-400 font-semibold text-lg">"{jobTitle}"</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirm" className="text-white">
              Digite <span className="font-bold text-red-400">"deletar"</span> para confirmar
            </Label>
            <Input
              id="confirm"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="deletar"
              className="bg-gray-800 border-gray-700 text-white"
              disabled={isDeleting}
              autoComplete="off"
            />
          </div>

          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
            <p className="text-blue-400 text-sm">
              ℹ️ A vaga será desativada mas os dados permanecerão no sistema para fins de histórico.
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isDeleting}
            className="border-gray-600 text-gray-300 hover:bg-gray-800"
          >
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={isConfirmDisabled}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            {isDeleting ? "Deletando..." : "Deletar Vaga"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
