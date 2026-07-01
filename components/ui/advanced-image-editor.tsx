"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { RotateCcw, RotateCw, ZoomIn, ZoomOut, Download, X, Move, Maximize2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface AdvancedImageEditorProps {
  imageUrl: string
  onSave: (editedImageUrl: string) => void
  onCancel: () => void
  type: 'avatar' | 'banner'
}

interface CropArea {
  x: number
  y: number
  width: number
  height: number
}

export function AdvancedImageEditor({ imageUrl, onSave, onCancel, type }: AdvancedImageEditorProps) {
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [rotation, setRotation] = useState(0)
  const [scale, setScale] = useState(1)
  const [brightness, setBrightness] = useState(100)
  const [contrast, setContrast] = useState(100)
  const [saturation, setSaturation] = useState(100)
  const [cropArea, setCropArea] = useState<CropArea>({ x: 0, y: 0, width: 0, height: 0 })
  const [imagePosition, setImagePosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [isLoading, setIsLoading] = useState(true)
  
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const previewCanvasRef = useRef<HTMLCanvasElement>(null)
  const { toast } = useToast()

  // Carregar imagem
  const loadImage = useCallback(() => {
    setIsLoading(true)
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      setImage(img)
      setIsLoading(false)
      
      // Definir área de crop inicial
      const containerSize = 400
      
      if (type === 'avatar') {
        // Avatar: círculo perfeito
        const cropSize = 360
        setCropArea({
          x: (containerSize - cropSize) / 2,
          y: (containerSize - cropSize) / 2,
          width: cropSize,
          height: cropSize
        })
      } else if (type === 'banner') {
        // Banner: proporção 3:1 (largura:altura)
        const cropWidth = containerSize * 0.9  // 90% da largura
        const cropHeight = cropWidth / 3      // Altura é 1/3 da largura (proporção 3:1)
        setCropArea({
          x: (containerSize - cropWidth) / 2,
          y: (containerSize - cropHeight) / 2,
          width: cropWidth,
          height: cropHeight
        })
      } else {
        // Post: proporção mais quadrada
        const cropSize = containerSize * 0.8
        setCropArea({
          x: (containerSize - cropSize) / 2,
          y: (containerSize - cropSize) / 2,
          width: cropSize,
          height: cropSize
        })
      }
    }
    img.onerror = () => {
      setIsLoading(false)
      toast({
        title: "Erro",
        description: "Não foi possível carregar a imagem",
        variant: "destructive"
      })
    }
    img.src = imageUrl
  }, [imageUrl, type, toast])

  // Desenhar imagem no canvas principal
  const drawMainCanvas = useCallback(() => {
    if (!image || !canvasRef.current) return

    const ctx = canvasRef.current.getContext('2d')
    if (!ctx) return

    const canvas = canvasRef.current
    const containerSize = Math.min(400, window.innerWidth * 0.3)
    
    canvas.width = containerSize
    canvas.height = containerSize

    // Limpar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Aplicar transformações
    ctx.save()
    
    // Centralizar e aplicar posição
    ctx.translate(canvas.width / 2 + imagePosition.x, canvas.height / 2 + imagePosition.y)
    
    // Rotacionar
    ctx.rotate((rotation * Math.PI) / 180)
    
    // Escalar
    ctx.scale(scale, scale)
    
    // Aplicar filtros
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`
    
    // Desenhar imagem
    const aspectRatio = image.width / image.height
    let drawWidth = containerSize * 1.2
    let drawHeight = drawWidth / aspectRatio
    
    ctx.drawImage(image, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight)
    
    ctx.restore()
    
    // Desenhar área de crop
    drawCropArea(ctx, containerSize)
  }, [image, rotation, scale, brightness, contrast, saturation, imagePosition, type])

  // Desenhar área de crop
  const drawCropArea = useCallback((ctx: CanvasRenderingContext2D, containerSize: number) => {
    if (type === 'avatar') {
      // Crop circular para avatar - usar tamanho fixo para garantir círculo perfeito
      const cropSize = 360 // Tamanho fixo para círculo perfeito
      const cropX = (containerSize - cropSize) / 2
      const cropY = (containerSize - cropSize) / 2
      const centerX = cropX + cropSize / 2
      const centerY = cropY + cropSize / 2
      const radius = cropSize / 2
      
      // Borda circular - círculo perfeito
      ctx.strokeStyle = '#6366f1'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI)
      ctx.stroke()
      
      // Cantos da área de crop
      const cornerSize = 15
      ctx.fillStyle = '#6366f1'
      
      // Canto superior
      ctx.fillRect(centerX - 2, centerY - radius - cornerSize, 4, cornerSize)
      // Canto inferior
      ctx.fillRect(centerX - 2, centerY + radius, 4, cornerSize)
      // Canto esquerdo
      ctx.fillRect(centerX - radius - cornerSize, centerY - 2, cornerSize, 4)
      // Canto direito
      ctx.fillRect(centerX + radius, centerY - 2, cornerSize, 4)
    } else if (type === 'banner') {
      // Crop retangular para banner
      // Overlay escuro mais transparente
      ctx.save()
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
      ctx.fillRect(0, 0, containerSize, containerSize)
      
      // Área de crop (transparente)
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillRect(cropArea.x, cropArea.y, cropArea.width, cropArea.height)
      
      ctx.restore()
      
      // Borda retangular
      ctx.strokeStyle = '#6366f1'
      ctx.lineWidth = 3
      ctx.strokeRect(cropArea.x, cropArea.y, cropArea.width, cropArea.height)
      
      // Cantos da área de crop
      const cornerSize = 20
      ctx.fillStyle = '#6366f1'
      
      // Canto superior esquerdo
      ctx.fillRect(cropArea.x - 2, cropArea.y - 2, cornerSize, 4)
      ctx.fillRect(cropArea.x - 2, cropArea.y - 2, 4, cornerSize)
      
      // Canto superior direito
      ctx.fillRect(cropArea.x + cropArea.width - cornerSize + 2, cropArea.y - 2, cornerSize, 4)
      ctx.fillRect(cropArea.x + cropArea.width - 2, cropArea.y - 2, 4, cornerSize)
      
      // Canto inferior esquerdo
      ctx.fillRect(cropArea.x - 2, cropArea.y + cropArea.height - 2, cornerSize, 4)
      ctx.fillRect(cropArea.x - 2, cropArea.y + cropArea.height - cornerSize + 2, 4, cornerSize)
      
      // Canto inferior direito
      ctx.fillRect(cropArea.x + cropArea.width - cornerSize + 2, cropArea.y + cropArea.height - 2, cornerSize, 4)
      ctx.fillRect(cropArea.x + cropArea.width - 2, cropArea.y + cropArea.height - cornerSize + 2, 4, cornerSize)
    } else {
      // Crop retangular para post - mais flexível
      // Overlay escuro mais transparente
      ctx.save()
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'
      ctx.fillRect(0, 0, containerSize, containerSize)
      
      // Área de crop (transparente)
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillRect(cropArea.x, cropArea.y, cropArea.width, cropArea.height)
      
      ctx.restore()
      
      // Borda retangular mais sutil
      ctx.strokeStyle = '#6366f1'
      ctx.lineWidth = 2
      ctx.strokeRect(cropArea.x, cropArea.y, cropArea.width, cropArea.height)
      
      // Cantos da área de crop menores
      const cornerSize = 15
      ctx.fillStyle = '#6366f1'
      
      // Canto superior esquerdo
      ctx.fillRect(cropArea.x - 2, cropArea.y - 2, cornerSize, 3)
      ctx.fillRect(cropArea.x - 2, cropArea.y - 2, 3, cornerSize)
      
      // Canto superior direito
      ctx.fillRect(cropArea.x + cropArea.width - cornerSize + 2, cropArea.y - 2, cornerSize, 3)
      ctx.fillRect(cropArea.x + cropArea.width - 2, cropArea.y - 2, 3, cornerSize)
      
      // Canto inferior esquerdo
      ctx.fillRect(cropArea.x - 2, cropArea.y + cropArea.height - 2, cornerSize, 3)
      ctx.fillRect(cropArea.x - 2, cropArea.y + cropArea.height - cornerSize + 2, 3, cornerSize)
      
      // Canto inferior direito
      ctx.fillRect(cropArea.x + cropArea.width - cornerSize + 2, cropArea.y + cropArea.height - 2, cornerSize, 3)
      ctx.fillRect(cropArea.x + cropArea.width - 2, cropArea.y + cropArea.height - cornerSize + 2, 3, cornerSize)
    }
  }, [cropArea, type])

  // Desenhar preview circular
  const drawPreview = useCallback(() => {
    if (!image || !previewCanvasRef.current || type !== 'avatar') return

    const ctx = previewCanvasRef.current.getContext('2d')
    if (!ctx) return

    const canvas = previewCanvasRef.current
    const size = 120 // Tamanho do preview
    
    canvas.width = size
    canvas.height = size

    // Limpar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Criar clipping path circular
    ctx.save()
    ctx.beginPath()
    ctx.arc(size / 2, size / 2, size / 2, 0, 2 * Math.PI)
    ctx.clip()

    // Aplicar transformações exatamente como no salvamento
    ctx.translate(size / 2, size / 2)
    ctx.translate(imagePosition.x * (size / 400), imagePosition.y * (size / 400)) // Escalar posição
    ctx.rotate((rotation * Math.PI) / 180)
    ctx.scale(scale, scale) // Mesma escala do editor principal
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`

    // Desenhar imagem com proporção correta
    const aspectRatio = image.width / image.height
    let drawWidth = size * 1.2 // Mesma proporção do editor principal
    let drawHeight = drawWidth / aspectRatio
    
    ctx.drawImage(image, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight)
    
    ctx.restore()

    // Borda do preview
    ctx.strokeStyle = '#6366f1'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(size / 2, size / 2, size / 2, 0, 2 * Math.PI)
    ctx.stroke()
  }, [image, rotation, scale, brightness, contrast, saturation, imagePosition])

  // Event handlers para mouse
  const handleMouseDown = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return

    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    // Sempre permitir arrastar a imagem (crop é fixo e invisível)
    setIsDragging(true)
    setDragStart({ x: x - imagePosition.x, y: y - imagePosition.y })
  }

  // Função para ajustar área de crop do banner para manter proporção 3:1
  const adjustBannerCrop = () => {
    if (type === 'banner') {
      const containerSize = 400
      const targetRatio = 3 // Proporção 3:1 (largura:altura)
      
      // Calcular nova altura baseada na largura atual
      const newHeight = cropArea.width / targetRatio
      
      // Ajustar se necessário
      if (Math.abs(newHeight - cropArea.height) > 5) {
        setCropArea(prev => ({
          ...prev,
          height: newHeight,
          y: (containerSize - newHeight) / 2
        }))
      }
    }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return

    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return

    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    setImagePosition({
      x: x - dragStart.x,
      y: y - dragStart.y
    })
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  // Carregar imagem quando o componente montar
  useEffect(() => {
    loadImage()
  }, [loadImage])

  // Redesenhar quando as propriedades mudarem
  useEffect(() => {
    if (image) {
      drawMainCanvas()
      if (type === 'avatar') {
        drawPreview()
      }
    }
  }, [image, rotation, scale, brightness, contrast, saturation, imagePosition, cropArea, drawMainCanvas, drawPreview])

  // Rotacionar imagem
  const rotateImage = (direction: 'left' | 'right') => {
    setRotation(prev => prev + (direction === 'left' ? -90 : 90))
  }

  // Zoom
  const zoomImage = (direction: 'in' | 'out') => {
    setScale(prev => {
      const newScale = direction === 'in' ? prev * 1.1 : prev * 0.9
      return Math.max(0.1, Math.min(5, newScale))
    })
  }

  // Resetar ajustes
  const resetAdjustments = () => {
    setRotation(0)
    setScale(1)
    setBrightness(100)
    setContrast(100)
    setSaturation(100)
    setImagePosition({ x: 0, y: 0 })
  }

  // Desenhar apenas a imagem transformada (sem overlay visual)
  const drawCleanImage = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    if (!image) return

    // Limpar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Aplicar transformações
    ctx.save()
    
    // Centralizar e aplicar posição
    ctx.translate(canvas.width / 2 + imagePosition.x, canvas.height / 2 + imagePosition.y)
    
    // Rotacionar
    ctx.rotate((rotation * Math.PI) / 180)
    
    // Escalar
    ctx.scale(scale, scale)
    
    // Aplicar filtros
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`
    
    // Desenhar imagem
    const aspectRatio = image.width / image.height
    let drawWidth = canvas.width * 1.2
    let drawHeight = drawWidth / aspectRatio
    
    ctx.drawImage(image, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight)
    
    ctx.restore()
  }, [image, rotation, scale, brightness, contrast, saturation, imagePosition])

  // Salvar imagem editada
  const saveEditedImage = () => {
    if (!image) return

    // Criar canvas de destino
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Para avatars, capturar exatamente a área de crop
    if (type === 'avatar') {
      const finalSize = 400
      canvas.width = finalSize
      canvas.height = finalSize

      // Criar clipping path circular
      ctx.save()
      ctx.beginPath()
      ctx.arc(finalSize / 2, finalSize / 2, finalSize / 2, 0, 2 * Math.PI)
      ctx.clip()

      // Desenhar imagem limpa
      drawCleanImage(ctx, canvas)
      
      ctx.restore()
    } else {
      // Para banners, usar proporção 3:1
      const finalSize = 1200
      const finalHeight = 400 // Proporção 3:1
      canvas.width = finalSize
      canvas.height = finalHeight

      // Desenhar imagem limpa
      drawCleanImage(ctx, canvas)
    }

    // Converter para blob e criar URL
    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob)
        onSave(url)
        toast({
          title: "Sucesso",
          description: "Imagem editada e salva com sucesso!"
        })
      }
    }, 'image/jpeg', 0.9)
  }

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-gray-900 rounded-lg p-3 sm:p-6 max-w-7xl w-full max-h-[95vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <h3 className="text-white text-lg sm:text-xl font-semibold">
            Editor Avançado - {type === 'avatar' ? 'Foto do Perfil' : type === 'banner' ? 'Foto da Capa' : 'Imagem do Post'}
          </h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={onCancel}
            className="text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className={`grid grid-cols-1 gap-4 sm:gap-6 ${type === 'avatar' ? 'md:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-2 lg:grid-cols-3'}`}>
          {/* Preview do Perfil - Apenas para avatar */}
          {type === 'avatar' && (
            <div className="md:col-span-1 lg:col-span-1">
              <div className="bg-gray-800 rounded-lg p-3 sm:p-4 mb-4">
                <h4 className="text-white text-sm font-medium mb-3">Preview do Perfil</h4>
                <div className="flex justify-center">
                  <canvas
                    ref={previewCanvasRef}
                    className="border-2 border-gray-600 rounded-full"
                    style={{ width: '120px', height: '120px' }}
                  />
                </div>
                <p className="text-gray-400 text-xs mt-2 text-center">
                  Como aparecerá no perfil
                </p>
              </div>
            </div>
          )}

          {/* Editor Principal */}
          <div className={type === 'avatar' ? 'md:col-span-1 lg:col-span-2' : 'md:col-span-1 lg:col-span-2'}>
            <div className="bg-gray-800 rounded-lg p-3 sm:p-4 mb-4 relative">
              {isLoading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="text-center">
                    <div className="w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <p className="text-gray-400">Carregando imagem...</p>
                  </div>
                </div>
              ) : (
                <canvas
                  ref={canvasRef}
                  className="w-full max-w-sm sm:max-w-md mx-auto block cursor-move"
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                />
              )}
            </div>
            
            {/* Controles de Transformação */}
            <div className="flex items-center gap-2 mb-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => rotateImage('left')}
                disabled={isLoading}
                className="border-gray-600 text-gray-300 disabled:opacity-50"
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => rotateImage('right')}
                disabled={isLoading}
                className="border-gray-600 text-gray-300 disabled:opacity-50"
              >
                <RotateCw className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => zoomImage('out')}
                disabled={isLoading}
                className="border-gray-600 text-gray-300 disabled:opacity-50"
              >
                <ZoomOut className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => zoomImage('in')}
                disabled={isLoading}
                className="border-gray-600 text-gray-300 disabled:opacity-50"
              >
                <ZoomIn className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={resetAdjustments}
                disabled={isLoading}
                className="border-gray-600 text-gray-300 disabled:opacity-50"
              >
                Resetar
              </Button>
              {type === 'banner' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={adjustBannerCrop}
                  disabled={isLoading}
                  className="border-gray-600 text-gray-300 disabled:opacity-50"
                >
                  <Maximize2 className="w-4 h-4" />
                </Button>
              )}
            </div>

            {/* Instruções */}
            <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-3">
              <div className="flex items-start gap-2">
                <Move className="w-4 h-4 text-blue-400 mt-0.5" />
                <div className="text-sm text-blue-300">
                  <p className="font-medium mb-1">Como usar:</p>
                  <ul className="text-xs space-y-1">
                    <li>• Arraste a imagem para reposicionar</li>
                    <li>• Use os controles para ajustar zoom e rotação</li>
                    {type === 'avatar' && <li>• Veja o preview circular à esquerda</li>}
                    {type === 'banner' && (
                      <>
                        <li>• A área de crop mantém proporção 3:1 para banner</li>
                        <li>• Use o botão de maximizar para ajustar automaticamente</li>
                      </>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Controles de Ajuste */}
          <div className={`space-y-4 sm:space-y-6 ${type === 'avatar' ? 'md:col-span-2 lg:col-span-1' : 'md:col-span-1 lg:col-span-1'}`}>
            {/* Brilho */}
            <div>
              <Label className="text-white text-sm">Brilho</Label>
              <Slider
                value={[brightness]}
                onValueChange={(value) => setBrightness(value[0])}
                max={200}
                min={0}
                step={1}
                disabled={isLoading}
                className="mt-2"
              />
              <div className="text-gray-400 text-xs mt-1">{brightness}%</div>
            </div>

            {/* Contraste */}
            <div>
              <Label className="text-white text-sm">Contraste</Label>
              <Slider
                value={[contrast]}
                onValueChange={(value) => setContrast(value[0])}
                max={200}
                min={0}
                step={1}
                disabled={isLoading}
                className="mt-2"
              />
              <div className="text-gray-400 text-xs mt-1">{contrast}%</div>
            </div>

            {/* Saturação */}
            <div>
              <Label className="text-white text-sm">Saturação</Label>
              <Slider
                value={[saturation]}
                onValueChange={(value) => setSaturation(value[0])}
                max={200}
                min={0}
                step={1}
                disabled={isLoading}
                className="mt-2"
              />
              <div className="text-gray-400 text-xs mt-1">{saturation}%</div>
            </div>

            {/* Zoom */}
            <div>
              <Label className="text-white text-sm">Zoom</Label>
              <Slider
                value={[scale * 100]}
                onValueChange={(value) => setScale(value[0] / 100)}
                max={500}
                min={10}
                step={1}
                disabled={isLoading}
                className="mt-2"
              />
              <div className="text-gray-400 text-xs mt-1">{Math.round(scale * 100)}%</div>
            </div>

            {/* Rotação */}
            <div>
              <Label className="text-white text-sm">Rotação</Label>
              <Slider
                value={[rotation]}
                onValueChange={(value) => setRotation(value[0])}
                max={360}
                min={-360}
                step={1}
                disabled={isLoading}
                className="mt-2"
              />
              <div className="text-gray-400 text-xs mt-1">{rotation}°</div>
            </div>
          </div>
        </div>

        {/* Botões de Ação */}
        <div className="flex flex-col sm:flex-row gap-3 mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-gray-700">
          <Button
            onClick={saveEditedImage}
            disabled={isLoading}
            className="flex-1 bg-purple-600 hover:bg-purple-700 text-white disabled:opacity-50"
          >
            <Download className="w-4 h-4 mr-2" />
            {isLoading ? 'Carregando...' : 'Salvar Imagem'}
          </Button>
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
            className="flex-1 border-gray-600 text-gray-300 disabled:opacity-50"
          >
            Cancelar
          </Button>
        </div>
      </div>
    </div>
  )
}
