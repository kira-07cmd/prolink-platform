"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useJobs } from "@/hooks/use-jobs"
import { useToast } from "@/hooks/use-toast"
import { Send, FileText, CheckCircle } from "lucide-react"

interface JobApplicationSectionProps {
  jobId: string
  userId: string
  jobTitle: string
  companyName: string
}

export function JobApplicationSection({ 
  jobId, 
  userId, 
  jobTitle, 
  companyName 
}: JobApplicationSectionProps) {
  const [coverLetter, setCoverLetter] = useState("")
  const [isApplying, setIsApplying] = useState(false)
  const [hasApplied, setHasApplied] = useState(false)
  const { applyToJob, hasApplied: checkHasApplied } = useJobs(userId)
  const { toast } = useToast()

  // Verificar se já se candidatou
  useEffect(() => {
    const checkApplication = async () => {
      try {
        const applied = await checkHasApplied(jobId)
        setHasApplied(applied)
      } catch (error) {
        console.error('Erro ao verificar candidatura:', error)
      }
    }
    
    if (userId && jobId) {
      checkApplication()
    }
  }, [userId, jobId, checkHasApplied])

  const handleApply = async () => {
    if (!coverLetter.trim()) {
      toast({
        title: "Carta de Apresentação Obrigatória",
        description: "Por favor, escreva uma carta de apresentação para se candidatar a esta vaga.",
        variant: "destructive"
      })
      return
    }

    setIsApplying(true)
    try {
      await applyToJob({
        job_id: jobId,
        cover_letter: coverLetter.trim()
      })
      
      setHasApplied(true)
      setCoverLetter("")
      
      toast({
        title: "Candidatura Enviada!",
        description: "Sua candidatura foi enviada com sucesso. Boa sorte!",
      })
    } catch (error) {
      console.error('Erro ao se candidatar:', error)
      toast({
        title: "Erro",
        description: "Não foi possível enviar sua candidatura. Tente novamente.",
        variant: "destructive"
      })
    } finally {
      setIsApplying(false)
    }
  }

  if (hasApplied) {
    return (
      <Card className="bg-green-900/20 border-green-500/30">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-600/20 rounded-full flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-green-400 font-semibold text-lg mb-1">
                Candidatura Enviada!
              </h3>
              <p className="text-gray-300">
                Você já se candidatou para a vaga de <strong>{jobTitle}</strong> na <strong>{companyName}</strong>.
                A empresa entrará em contato em breve.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <FileText className="w-5 h-5 text-purple-400" />
          Candidatar-se à Vaga
        </CardTitle>
        <p className="text-gray-400">
          Envie sua candidatura para <strong className="text-white">{jobTitle}</strong> na <strong className="text-white">{companyName}</strong>
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Carta de Apresentação *
          </label>
          <Textarea
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            placeholder="Conte-nos por que você é a pessoa ideal para esta vaga. Destaque suas experiências, habilidades e motivações..."
            className="min-h-[120px] bg-gray-900 border-gray-600 text-white placeholder-gray-400 focus:border-purple-500"
            maxLength={1000}
          />
          <p className="text-xs text-gray-500 mt-1">
            {coverLetter.length}/1000 caracteres
          </p>
        </div>

        <div className="flex gap-3">
          <Button
            onClick={handleApply}
            disabled={isApplying || !coverLetter.trim()}
            className="bg-purple-600 hover:bg-purple-700 text-white flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            {isApplying ? 'Enviando...' : 'Enviar Candidatura'}
          </Button>
        </div>

        <div className="text-xs text-gray-500 space-y-1">
          <p>• Sua candidatura será enviada diretamente para a empresa</p>
          <p>• Você receberá uma notificação quando houver atualizações</p>
          <p>• Mantenha seu perfil atualizado para aumentar suas chances</p>
        </div>
      </CardContent>
    </Card>
  )
}
