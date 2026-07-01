"use client"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Users, Mail, Calendar, ExternalLink, FileText, Loader2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { Application } from "@/lib/types"

interface ApplicantsListModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  jobId: string
  jobTitle: string
}

export function ApplicantsListModal({
  open,
  onOpenChange,
  jobId,
  jobTitle
}: ApplicantsListModalProps) {
  const [applicants, setApplicants] = useState<Application[]>([])
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    if (open && jobId) {
      fetchApplicants()
    }
  }, [open, jobId])

  const fetchApplicants = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('applications')
        .select(`
          *,
          applicant:profiles(*)
        `)
        .eq('job_id', jobId)
        .order('created_at', { ascending: false })

      if (error) throw error

      setApplicants(data || [])
    } catch (error) {
      console.error('Erro ao buscar candidatos:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { label: 'Pendente', className: 'bg-amber-600 text-white' },
      reviewed: { label: 'Em análise', className: 'bg-blue-600 text-white' },
      accepted: { label: 'Aceito', className: 'bg-green-600 text-white' },
      rejected: { label: 'Rejeitado', className: 'bg-red-600 text-white' }
    }
    return statusConfig[status as keyof typeof statusConfig] || statusConfig.pending
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[80vh] bg-gray-900 border-gray-800 overflow-hidden flex flex-col">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-purple-600/20 rounded-full flex items-center justify-center">
              <Users className="w-6 h-6 text-purple-400" />
            </div>
            <div className="flex-1">
              <DialogTitle className="text-white text-xl">
                Candidatos da Vaga
              </DialogTitle>
              <DialogDescription className="text-gray-400 pt-1">
                {jobTitle}
              </DialogDescription>
            </div>
            <Badge variant="secondary" className="bg-purple-600 text-white">
              {applicants.length} {applicants.length === 1 ? 'candidato' : 'candidatos'}
            </Badge>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-2">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
            </div>
          ) : applicants.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">Nenhum candidato ainda</p>
              <p className="text-gray-500 text-sm mt-2">
                Quando alguém se candidatar, aparecerá aqui.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {applicants.map((application) => (
                <div
                  key={application.id}
                  className="bg-gray-800 border border-gray-700 rounded-lg p-4 hover:border-gray-600 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    {/* Avatar do Candidato */}
                    <Avatar className="w-12 h-12 flex-shrink-0">
                      <AvatarImage src={application.applicant?.avatar_url} />
                      <AvatarFallback className="bg-purple-600 text-white">
                        {application.applicant?.full_name?.charAt(0).toUpperCase() || 'C'}
                      </AvatarFallback>
                    </Avatar>

                    {/* Informações do Candidato */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="text-white font-semibold text-lg">
                            {application.applicant?.full_name || 'Candidato'}
                          </h4>
                          {application.applicant?.email && (
                            <div className="flex items-center gap-1 text-gray-400 text-sm mt-1">
                              <Mail className="w-4 h-4" />
                              {application.applicant.email}
                            </div>
                          )}
                        </div>
                        <Badge 
                          variant="secondary" 
                          className={getStatusBadge(application.status).className}
                        >
                          {getStatusBadge(application.status).label}
                        </Badge>
                      </div>

                      {/* Data de Candidatura */}
                      <div className="flex items-center gap-1 text-gray-400 text-sm mb-3">
                        <Calendar className="w-4 h-4" />
                        Candidatou-se em {formatDate(application.created_at)}
                      </div>

                      {/* Carta de Apresentação */}
                      {application.cover_letter && (
                        <div className="mt-4 p-3 bg-gray-900/50 rounded-lg border border-gray-700">
                          <div className="flex items-center gap-2 mb-2">
                            <FileText className="w-4 h-4 text-purple-400" />
                            <span className="text-purple-400 text-sm font-medium">Carta de Apresentação</span>
                          </div>
                          <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
                            {application.cover_letter}
                          </p>
                        </div>
                      )}

                      {/* Informações do Perfil */}
                      {application.applicant && (
                        <div className="flex items-center gap-2 text-sm mt-3">
                          {application.applicant.location && (
                            <span className="text-gray-400">
                              📍 {application.applicant.location}
                            </span>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-purple-600 text-purple-400 hover:bg-purple-600/10"
                            onClick={() => window.open(`/profile?id=${application.applicant_id}`, '_blank')}
                          >
                            <ExternalLink className="w-4 h-4 mr-1" />
                            Ver Perfil
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
