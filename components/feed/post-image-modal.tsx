"use client"

import { Dialog, DialogContent } from "@/components/ui/dialog"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface PostImageModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  imageUrl: string
  authorName?: string
}

export function PostImageModal({ 
  open, 
  onOpenChange, 
  imageUrl, 
  authorName 
}: PostImageModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0 bg-gray-900 border-gray-700">
        <div className="relative">
          {/* Botão de fechar */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="absolute top-4 right-4 z-10 bg-black/50 hover:bg-black/70 text-white border-0"
          >
            <X className="w-4 h-4" />
          </Button>

          {/* Imagem do post */}
          <div className="flex items-center justify-center p-4">
            <img
              src={imageUrl}
              alt={`Post de ${authorName || 'usuário'}`}
              className="max-w-full max-h-[80vh] object-contain rounded-lg"
            />
          </div>

          {/* Informações do post */}
          {authorName && (
            <div className="px-4 pb-4">
              <p className="text-white text-sm text-center">
                Post de <span className="font-medium">{authorName}</span>
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
