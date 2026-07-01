"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useJobs } from "@/hooks/use-jobs"
import { Application } from "@/lib/types"
import { Calendar, MapPin, Clock, FileText, Building, X } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface MyApplicationsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userId: string
}

export function MyApplicationsModal({ open, onOpenChange, userId }: MyApplicationsModalProps) {
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(false)
  const { fetchUserApplications } = useJobs(userId)
  const { toast } = useToast()

  useEffect(() => {
    if (open && userId) {
      loadApplications()
    }
  }, [open, userId])

  const loadApplications = async () => {
    setLoading(true)
    try {
      const userApplications = await fetchUserApplications()
      console.log('🔍 DEBUG - Candidaturas carregadas:', userApplications)
      console.log('🔍 DEBUG - Primeira candidatura:', userApplications[0])
      if (userApplications[0]) {
        console.log('🔍 DEBUG - Job da primeira candidatura:', userApplications[0].job)
        console.log('🔍 DEBUG - Company da primeira candidatura:', userApplications[0].job?.company)
      }
      setApplications(userApplications)
    } catch (error) {
      console.error('Erro ao carregar candidaturas:', error)
      toast({
        title: "Erro",
        description: "Não foi possível carregar suas candidaturas",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return { label: 'Pendente', className: 'bg-yellow-600/20 text-yellow-400 border-yellow-500/30' }
      case 'accepted':
        return { label: 'Aceita', className: 'bg-green-600/20 text-green-400 border-green-500/30' }
      case 'rejected':
        return { label: 'Rejeitada', className: 'bg-red-600/20 text-red-400 border-red-500/30' }
      default:
        return { label: 'Pendente', className: 'bg-gray-600/20 text-gray-400 border-gray-500/30' }
    }
  }

  const getJobTypeLabel = (jobType: string) => {
    const types: { [key: string]: string } = {
      'full_time': 'Tempo Integral',
      'part_time': 'Meio Período',
      'contract': 'Contrato',
      'internship': 'Estágio',
      'freelance': 'Freelance'
    }
    return types[jobType] || jobType
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] max-h-[80vh] bg-gray-900 border-gray-800 overflow-hidden flex flex-col">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-purple-600/20 rounded-full flex items-center justify-center">
              <FileText className="w-6 h-6 text-purple-400" />
            </div>
            <div className="flex-1">
              <DialogTitle className="text-white text-xl">
                Minhas Candidaturas
              </DialogTitle>
              <p className="text-gray-400 text-sm mt-1">
                Acompanhe o status de todas as suas candidaturas
              </p>
            </div>
            <Badge variant="secondary" className="bg-purple-600 text-white">
              {applications.length} {applications.length === 1 ? 'candidatura' : 'candidaturas'}
            </Badge>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-2">
          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-gray-800/50 rounded-lg p-4 animate-pulse">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gray-700 rounded-full"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-700 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-700 rounded w-1/2"></div>
                      <div className="h-3 bg-gray-700 rounded w-1/4"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : applications.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-white text-lg font-semibold mb-2">Nenhuma candidatura encontrada</h3>
              <p className="text-gray-400 mb-4">
                Você ainda não se candidatou a nenhuma vaga.
              </p>
              <Button
                onClick={() => onOpenChange(false)}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                Explorar Vagas
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((application) => (
                <div
                  key={application.id}
                  className="bg-gray-800/50 rounded-lg p-4 hover:bg-gray-800/70 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    {/* Logo da Empresa */}
                    <button
                      onClick={() => window.open(`/profile?id=${application.job?.company_id}`, '_blank')}
                      className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-lg flex-shrink-0 hover:bg-purple-700 transition-colors cursor-pointer"
                    >
                      {(application.job?.company?.company_name || application.job?.company?.full_name || 'Empresa').charAt(0).toUpperCase()}
                    </button>

                    {/* Informações da Candidatura */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <button
                            onClick={() => window.open(`/job/${application.job?.id}`, '_blank')}
                            className="text-white font-semibold text-lg mb-1 hover:text-purple-400 hover:underline transition-colors cursor-pointer text-left"
                          >
                            {application.job?.title || 'Vaga'}
                          </button>
                          <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
                            <Building className="w-4 h-4" />
                            <button
                              onClick={() => window.open(`/profile?id=${application.job?.company_id}`, '_blank')}
                              className="text-purple-400 hover:text-purple-300 hover:underline transition-colors cursor-pointer"
                            >
                              {application.job?.company?.company_name || application.job?.company?.full_name || 'Empresa'}
                            </button>
                          </div>
                        </div>
                        <Badge 
                          variant="secondary" 
                          className={getStatusBadge(application.status).className}
                        >
                          {getStatusBadge(application.status).label}
                        </Badge>
                      </div>

                      {/* Detalhes da Vaga */}
                      <div className="flex items-center gap-4 text-gray-400 text-sm mb-3">
                        {application.job?.location && (
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            <span>{application.job.location}</span>
                          </div>
                        )}
                        {application.job?.job_type && (
                          <span>{getJobTypeLabel(application.job.job_type)}</span>
                        )}
                        {application.job?.experience_level && (
                          <span>{application.job.experience_level}</span>
                        )}
                      </div>

                      {/* Data de Candidatura */}
                      <div className="flex items-center gap-1 text-gray-400 text-sm mb-3">
                        <Calendar className="w-4 h-4" />
                        <span>Candidatou-se em {formatDate(application.created_at)}</span>
                      </div>

                      {/* Carta de Apresentação */}
                      {application.cover_letter && (
                        <div className="bg-gray-900/50 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-2">
                            <FileText className="w-4 h-4 text-purple-400" />
                            <span className="text-purple-400 text-sm font-medium">Carta de Apresentação</span>
                          </div>
                          <p className="text-gray-300 text-sm leading-relaxed">
                            {application.cover_letter}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end pt-4 border-t border-gray-800">
          <Button
            onClick={() => onOpenChange(false)}
            variant="outline"
            className="border-gray-600 text-gray-300 hover:bg-gray-800"
          >
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
