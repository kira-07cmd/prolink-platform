"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import { createPortal } from "react-dom"
import { Button } from "@/components/ui/button"
import { X, RotateCcw, RotateCw, ZoomIn, ZoomOut } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import ReactCrop, { 
  centerCrop, 
  makeAspectCrop, 
  Crop, 
  PixelCrop,
  convertToPixelCrop
} from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'

interface InstagramCropEditorProps {
  imageUrl: string
  onSave: (croppedImageUrl: string) => void
  onCancel: () => void
}

export function InstagramCropEditor({ imageUrl, onSave, onCancel }: InstagramCropEditorProps) {
  const [crop, setCrop] = useState<Crop>()
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>()
  const [scale, setScale] = useState(1)
  const [rotate, setRotate] = useState(0)
  const [aspect, setAspect] = useState<number | undefined>(undefined)
  const [useOriginal, setUseOriginal] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  
  const imgRef = useRef<HTMLImageElement>(null)
  const previewCanvasRef = useRef<HTMLCanvasElement>(null)
  const hiddenAnchorRef = useRef<HTMLAnchorElement>(null)
  const blobUrlRef = useRef<string>()
  const { toast } = useToast()

  // Limpar blob URL anterior
  if (blobUrlRef.current) {
    URL.revokeObjectURL(blobUrlRef.current)
  }

  function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    if (aspect) {
      const { width, height } = e.currentTarget
      setCrop(centerCrop(
        makeAspectCrop(
          {
            unit: '%',
            width: 90,
          },
          aspect,
          width,
          height
        ),
        width,
        height
      ))
    }
  }

  function onDownloadCropClick() {
    if (!previewCanvasRef.current) {
      throw new Error('Crop canvas does not exist')
    }

    previewCanvasRef.current.toBlob((blob) => {
      if (!blob) {
        throw new Error('Failed to create blob')
      }
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current)
      }
      blobUrlRef.current = URL.createObjectURL(blob)
      hiddenAnchorRef.current!.href = blobUrlRef.current
      hiddenAnchorRef.current!.click()
    })
  }

  function onSaveCrop() {
    setIsLoading(true)
    
    if (useOriginal) {
      // Usar imagem original sem crop
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current)
      }
      blobUrlRef.current = imageUrl
      onSave(blobUrlRef.current)
      setIsLoading(false)
    } else {
      // Usar crop normal
      if (!previewCanvasRef.current) {
        throw new Error('Crop canvas does not exist')
      }
      
      previewCanvasRef.current.toBlob((blob) => {
        if (!blob) {
          throw new Error('Failed to create blob')
        }
        if (blobUrlRef.current) {
          URL.revokeObjectURL(blobUrlRef.current)
        }
        blobUrlRef.current = URL.createObjectURL(blob)
        onSave(blobUrlRef.current)
        setIsLoading(false)
      })
    }
  }

  // Canvas para preview
  const canvasPreview = useCallback(
    (canvas: HTMLCanvasElement, crop: PixelCrop, scale = 1, rotate = 0) => {
      const ctx = canvas.getContext('2d')

      if (!ctx) {
        throw new Error('No 2d context')
      }

      const scaleX = imgRef.current!.naturalWidth / imgRef.current!.width
      const scaleY = imgRef.current!.naturalHeight / imgRef.current!.height
      const pixelRatio = window.devicePixelRatio

      canvas.width = Math.floor(crop.width * scaleX * pixelRatio)
      canvas.height = Math.floor(crop.height * scaleY * pixelRatio)

      ctx.scale(pixelRatio, pixelRatio)
      ctx.imageSmoothingQuality = 'high'

      const cropX = crop.x * scaleX
      const cropY = crop.y * scaleY

      const rotateRads = rotate * (Math.PI / 180)
      const centerX = imgRef.current!.naturalWidth / 2
      const centerY = imgRef.current!.naturalHeight / 2

      ctx.save()

      // 5) Move the crop origin to the canvas origin (0,0)
      ctx.translate(-cropX, -cropY)
      // 4) Move the origin to the center of the original position
      ctx.translate(centerX, centerY)
      // 3) Rotate around the origin
      ctx.rotate(rotateRads)
      // 2) Scale the image
      ctx.scale(scale, scale)
      // 1) Move the center of the image to the origin (0,0)
      ctx.translate(-centerX, -centerY)
      ctx.drawImage(
        imgRef.current!,
        0,
        0,
        imgRef.current!.naturalWidth,
        imgRef.current!.naturalHeight,
        0,
        0,
        imgRef.current!.naturalWidth,
        imgRef.current!.naturalHeight
      )

      ctx.restore()
    },
    []
  )

  // Atualizar preview quando crop mudar
  const updatePreview = useCallback(() => {
    if (previewCanvasRef.current && imgRef.current) {
      if (useOriginal) {
        // Mostrar imagem original no preview
        const canvas = previewCanvasRef.current
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        const maxSize = 200
        const aspectRatio = imgRef.current.naturalWidth / imgRef.current.naturalHeight
        
        let width = maxSize
        let height = maxSize / aspectRatio
        
        if (height > maxSize) {
          height = maxSize
          width = maxSize * aspectRatio
        }

        canvas.width = width
        canvas.height = height

        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(imgRef.current, 0, 0, width, height)
      } else if (completedCrop) {
        // Mostrar crop normal
        canvasPreview(previewCanvasRef.current, completedCrop, scale, rotate)
      }
    }
  }, [completedCrop, scale, rotate, canvasPreview, useOriginal])

  // Atualizar preview
  useEffect(() => {
    updatePreview()
  }, [updatePreview])

  const modalContent = (
    <div 
      className="fixed inset-0 bg-black/80 flex items-center justify-center p-4" 
      style={{ 
        position: 'fixed', 
        top: 0, 
        left: 0, 
        right: 0, 
        bottom: 0,
        zIndex: 99999,
        pointerEvents: 'auto'
      }}
      onClick={(e) => {
        // Fechar ao clicar no overlay (fora do conteúdo)
        if (e.target === e.currentTarget) {
          onCancel()
        }
      }}
    >
      <div 
        className="bg-gray-900 rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto relative"
        style={{
          zIndex: 100000,
          pointerEvents: 'auto',
          position: 'relative'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-white text-xl font-semibold">Editar Imagem</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={onCancel}
            className="text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Editor Principal */}
          <div className="lg:col-span-2">
            <div className="bg-gray-800 rounded-lg p-4 mb-4">
              <div className="flex justify-center">
                {useOriginal ? (
                  <img
                    ref={imgRef}
                    alt="Original image"
                    src={imageUrl}
                    style={{ 
                      transform: `scale(${scale}) rotate(${rotate}deg)`,
                      maxHeight: '400px',
                      maxWidth: '100%'
                    }}
                    onLoad={onImageLoad}
                  />
                ) : (
                  <ReactCrop
                    crop={crop}
                    onChange={(_, percentCrop) => setCrop(percentCrop)}
                    onComplete={(c) => setCompletedCrop(c)}
                    aspect={aspect}
                    minWidth={100}
                    minHeight={100}
                  >
                    <img
                      ref={imgRef}
                      alt="Crop me"
                      src={imageUrl}
                      style={{ 
                        transform: `scale(${scale}) rotate(${rotate}deg)`,
                        maxHeight: '400px',
                        maxWidth: '100%'
                      }}
                      onLoad={onImageLoad}
                    />
                  </ReactCrop>
                )}
              </div>
            </div>

            {/* Controles */}
            <div className="bg-gray-800 rounded-lg p-4">
              <div className="grid grid-cols-2 gap-4">
                {/* Aspect Ratio */}
                <div>
                  <label className="text-white text-sm mb-2 block">Proporção</label>
                  <div className="flex gap-2 flex-wrap">
                    <Button
                      variant={useOriginal ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        setUseOriginal(true)
                        setAspect(undefined)
                      }}
                      className={useOriginal ? "bg-purple-600" : "border-gray-700"}
                    >
                      Original
                    </Button>
                    <Button
                      variant={aspect === 1 && !useOriginal ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        setAspect(1)
                        setUseOriginal(false)
                      }}
                      className={aspect === 1 && !useOriginal ? "bg-purple-600" : "border-gray-700"}
                    >
                      1:1
                    </Button>
                    <Button
                      variant={aspect === 16/9 && !useOriginal ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        setAspect(16/9)
                        setUseOriginal(false)
                      }}
                      className={aspect === 16/9 && !useOriginal ? "bg-purple-600" : "border-gray-700"}
                    >
                      16:9
                    </Button>
                    <Button
                      variant={aspect === 4/3 && !useOriginal ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        setAspect(4/3)
                        setUseOriginal(false)
                      }}
                      className={aspect === 4/3 && !useOriginal ? "bg-purple-600" : "border-gray-700"}
                    >
                      4:3
                    </Button>
                    <Button
                      variant={aspect === undefined && !useOriginal ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        setAspect(undefined)
                        setUseOriginal(false)
                      }}
                      className={aspect === undefined && !useOriginal ? "bg-purple-600" : "border-gray-700"}
                    >
                      Livre
                    </Button>
                  </div>
                </div>

                {/* Rotação e Zoom */}
                <div>
                  <label className="text-white text-sm mb-2 block">Ajustes</label>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setRotate(prev => prev - 90)}
                      className="border-gray-700"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setRotate(prev => prev + 90)}
                      className="border-gray-700"
                    >
                      <RotateCw className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setScale(prev => Math.max(0.5, prev - 0.1))}
                      className="border-gray-700"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setScale(prev => Math.min(2, prev + 0.1))}
                      className="border-gray-700"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="lg:col-span-1">
            <div className="bg-gray-800 rounded-lg p-4">
              <h4 className="text-white text-sm font-medium mb-3">Preview</h4>
              <div className="flex justify-center">
                <canvas
                  ref={previewCanvasRef}
                  className="border-2 border-gray-600 rounded-lg max-w-full"
                  style={{ maxWidth: '200px', maxHeight: '200px' }}
                />
              </div>
              <p className="text-gray-400 text-xs mt-2 text-center">
                {useOriginal ? "Imagem original completa" : "Como aparecerá no post"}
              </p>
            </div>
          </div>
        </div>

        {/* Botões de Ação */}
        <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-700">
          <Button
            variant="outline"
            onClick={onCancel}
            className="border-gray-700 text-gray-400 hover:text-white"
          >
            Cancelar
          </Button>
          <Button
            onClick={(e) => {
              e.stopPropagation()
              onSaveCrop()
            }}
            disabled={isLoading || (!completedCrop && !useOriginal)}
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            {isLoading ? "Salvando..." : "Usar Foto"}
          </Button>
        </div>

        {/* Hidden anchor for download */}
        <a
          ref={hiddenAnchorRef}
          download
          style={{
            position: 'absolute',
            top: '-200vh',
            visibility: 'hidden',
          }}
        >
          Hidden download
        </a>
      </div>
    </div>
  )

  // Renderizar usando Portal para garantir que fique acima de tudo
  if (typeof window === 'undefined') {
    return modalContent
  }

  return createPortal(modalContent, document.body)
}
