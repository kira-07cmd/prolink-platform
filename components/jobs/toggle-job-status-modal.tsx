"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { AlertCircle, CheckCircle, XCircle } from "lucide-react"

interface ToggleJobStatusModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  isActivating: boolean // true = reativar, false = desativar
  jobTitle: string
  isProcessing: boolean
}

export function ToggleJobStatusModal({
  open,
  onOpenChange,
  onConfirm,
  isActivating,
  jobTitle,
  isProcessing
}: ToggleJobStatusModalProps) {
  const handleClose = () => {
    if (!isProcessing) {
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px] bg-gray-900 border-gray-800">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
              isActivating 
                ? 'bg-green-500/20' 
                : 'bg-amber-500/20'
            }`}>
              {isActivating ? (
                <CheckCircle className="w-6 h-6 text-green-500" />
              ) : (
                <XCircle className="w-6 h-6 text-amber-500" />
              )}
            </div>
            <DialogTitle className="text-white text-xl">
              {isActivating ? 'Reativar Vaga' : 'Desativar Vaga'}
            </DialogTitle>
          </div>
          <DialogDescription className="text-gray-400 pt-2">
            {isActivating 
              ? 'A vaga voltará a aparecer na listagem pública e receberá novas candidaturas.'
              : 'A vaga será removida da listagem pública e não receberá novas candidaturas.'
            }
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className={`border rounded-lg p-4 ${
            isActivating
              ? 'bg-green-500/10 border-green-500/30'
              : 'bg-amber-500/10 border-amber-500/30'
          }`}>
            <p className="text-white font-medium mb-2">
              {isActivating ? 'Você está prestes a reativar:' : 'Você está prestes a desativar:'}
            </p>
            <p className={`font-semibold text-lg ${
              isActivating ? 'text-green-400' : 'text-amber-400'
            }`}>
              "{jobTitle}"
            </p>
          </div>

          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
            <p className="text-blue-400 text-sm">
              {isActivating 
                ? 'ℹ️ A vaga voltará a receber candidaturas e aparecerá para todos os usuários.'
                : 'ℹ️ Você poderá reativar esta vaga a qualquer momento em "Gerenciar minhas Vagas".'
              }
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isProcessing}
            className="border-gray-600 text-gray-300 hover:bg-gray-800"
          >
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={onConfirm}
            disabled={isProcessing}
            className={isActivating 
              ? 'bg-green-600 hover:bg-green-700 text-white'
              : 'bg-amber-600 hover:bg-amber-700 text-white'
            }
          >
            {isProcessing 
              ? (isActivating ? 'Reativando...' : 'Desativando...') 
              : (isActivating ? 'Reativar Vaga' : 'Desativar Vaga')
            }
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
