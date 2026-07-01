"use client"

import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ProfileAvatarModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  avatarUrl?: string
  displayName?: string
  accountType: string
}

export function ProfileAvatarModal({ 
  open, 
  onOpenChange, 
  avatarUrl, 
  displayName,
  accountType 
}: ProfileAvatarModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 bg-gray-900 border-gray-700">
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

          {/* Foto de perfil em tamanho grande */}
          <div className="flex flex-col items-center p-8">
            <div 
              className="w-64 h-64 rounded-full bg-black mb-4"
              style={{
                transform: 'translateZ(0)',
                WebkitBackfaceVisibility: 'hidden',
                WebkitPerspective: 1000,
                WebkitTransform: 'translate3d(0, 0, 0)',
                isolation: 'isolate',
                WebkitFontSmoothing: 'antialiased',
                MozOsxFontSmoothing: 'grayscale',
                padding: '3px',
                boxShadow: '0 0 0 1px rgba(0, 0, 0, 0.3), inset 0 0 4px rgba(0, 0, 0, 0.4)'
              }}
            >
              <Avatar 
                className="w-full h-full border-0"
                style={{
                  transform: 'translateZ(0)',
                  WebkitBackfaceVisibility: 'hidden',
                  isolation: 'isolate',
                  boxShadow: '0 0 12px rgba(0, 0, 0, 0.3), inset 0 0 4px rgba(0, 0, 0, 0.2)'
                }}
              >
                <AvatarImage 
                  src={avatarUrl || ""} 
                  className="rounded-full object-cover" 
                  style={{
                    transform: 'translateZ(0)',
                    WebkitBackfaceVisibility: 'hidden',
                    imageRendering: '-webkit-optimize-contrast',
                    WebkitFontSmoothing: 'antialiased',
                    filter: 'blur(0px)',
                    boxShadow: 'inset 0 0 3px rgba(0, 0, 0, 0.3), 0 0 2px rgba(0, 0, 0, 0.2)'
                  }}
                />
                <AvatarFallback className="bg-black text-white text-6xl rounded-full">
                  {displayName?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
            </div>

            {/* Informações do usuário */}
            <div className="text-center">
              <h3 className="text-white text-xl font-semibold mb-1">
                {displayName || "Usuário"}
              </h3>
              <p className="text-gray-400 text-sm">
                {accountType === "company" ? "Empresa" : "Pessoa"}
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
