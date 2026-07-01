"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useJobs } from "@/hooks/use-jobs"
import { Job } from "@/lib/types"
import { MapPin, Clock, Banknote, Users, Briefcase, FileText, Trash2, XCircle, CheckCircle } from "lucide-react"
import { JobCard } from "./job-card"
import { DeleteJobModal } from "./delete-job-modal"
import { ToggleJobStatusModal } from "./toggle-job-status-modal"
import { ApplicantsListModal } from "./applicants-list-modal"
import { ApplyConfirmationModal } from "./apply-confirmation-modal"

interface JobsListProps {
  userId?: string
  searchQuery?: string
  filters?: {
    jobTypes: string[]
    experience: string[]
    modality: string[]
    salaryRange: string[]
  }
  onRefresh?: number
  showOnlyMyJobs?: boolean
  isCompany?: boolean
}

export function JobsList({ userId, searchQuery = '', filters, onRefresh, showOnlyMyJobs = false, isCompany = false }: JobsListProps) {
  const { jobs, loading, applyToJob, deleteJob, deactivateJob, reactivateJob, refreshJobs, fetchAllCompanyJobsIncludingInactive } = useJobs(userId)
  const [applyingJobs, setApplyingJobs] = useState<Set<string>>(new Set())
  const [appliedJobs, setAppliedJobs] = useState<Set<string>>(new Set())
  const [visibleJobs, setVisibleJobs] = useState(jobs)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [jobToDelete, setJobToDelete] = useState<Job | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [toggleStatusModalOpen, setToggleStatusModalOpen] = useState(false)
  const [jobToToggle, setJobToToggle] = useState<Job | null>(null)
  const [isTogglingStatus, setIsTogglingStatus] = useState(false)
  const [applicantsModalOpen, setApplicantsModalOpen] = useState(false)
  const [selectedJobForApplicants, setSelectedJobForApplicants] = useState<Job | null>(null)
  const [applyConfirmationModalOpen, setApplyConfirmationModalOpen] = useState(false)
  const [jobToApply, setJobToApply] = useState<Job | null>(null)

  // Verificar quais vagas o usuário já se candidatou
  useEffect(() => {
    if (!userId) return

    const checkAppliedJobs = async () => {
      const appliedSet = new Set<string>()
      for (const job of jobs) {
        try {
          const hasApplied = await checkIfApplied(job.id)
          if (hasApplied) {
            appliedSet.add(job.id)
          }
        } catch (error) {
          console.error('Erro ao verificar candidatura:', error)
        }
      }
      setAppliedJobs(appliedSet)
    }

    checkAppliedJobs()
  }, [jobs, userId])

  const checkIfApplied = async (jobId: string): Promise<boolean> => {
    if (!userId) return false
    
    try {
      const { createClient } = await import('@/lib/supabase/client')
      const supabase = createClient()
      
      const { data, error } = await supabase
        .from('applications')
        .select('id')
        .eq('job_id', jobId)
        .eq('applicant_id', userId)
        .single()

      if (error && error.code !== 'PGRST116') {
        throw error
      }

      return !!data
    } catch (err) {
      console.error('Erro ao verificar candidatura:', err)
      return false
    }
  }

  const handleApplyClick = (job: Job) => {
    setJobToApply(job)
    setApplyConfirmationModalOpen(true)
  }

  const handleApplyConfirm = async (coverLetter?: string) => {
    if (!jobToApply) return
    
    const jobId = jobToApply.id
    if (applyingJobs.has(jobId)) return // Prevenir múltiplos cliques
    
    setApplyingJobs(prev => new Set(prev).add(jobId))
    try {
      await applyToJob({ job_id: jobId, cover_letter: coverLetter })
      setAppliedJobs(prev => new Set(prev).add(jobId))
      setApplyConfirmationModalOpen(false)
      setJobToApply(null)
    } catch (error) {
      console.error('Erro ao se candidatar:', error)
    } finally {
      setApplyingJobs(prev => {
        const newSet = new Set(prev)
        newSet.delete(jobId)
        return newSet
      })
    }
  }

  const handleDeleteClick = (job: Job) => {
    setJobToDelete(job)
    setDeleteModalOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!jobToDelete) return

    setIsDeleting(true)
    try {
      await deleteJob(jobToDelete.id)
      setDeleteModalOpen(false)
      setJobToDelete(null)
    } catch (error) {
      console.error('Erro ao deletar vaga:', error)
    } finally {
      setIsDeleting(false)
    }
  }

  const isJobOwner = (job: Job): boolean => {
    return userId === job.company_id
  }

  const handleDeactivateClick = (job: Job) => {
    setJobToToggle(job)
    setToggleStatusModalOpen(true)
  }

  const handleReactivateClick = (job: Job) => {
    setJobToToggle(job)
    setToggleStatusModalOpen(true)
  }

  const handleToggleStatusConfirm = async () => {
    if (!jobToToggle) return

    const isActivating = !(jobToToggle as any).is_active
    setIsTogglingStatus(true)

    try {
      if (isActivating) {
        await reactivateJob(jobToToggle.id)
      } else {
        await deactivateJob(jobToToggle.id)
      }
      setToggleStatusModalOpen(false)
      setJobToToggle(null)
    } catch (error) {
      console.error('Erro ao alterar status da vaga:', error)
    } finally {
      setIsTogglingStatus(false)
    }
  }

  const handleViewApplicants = (job: Job) => {
    setSelectedJobForApplicants(job)
    setApplicantsModalOpen(true)
  }

  const formatSalary = (min?: number, max?: number) => {
    if (!min && !max) return 'Salário a combinar'
    if (min && max) return `R$ ${min.toLocaleString()} - R$ ${max.toLocaleString()}`
    if (min) return `A partir de R$ ${min.toLocaleString()}`
    if (max) return `Até R$ ${max.toLocaleString()}`
    return 'Salário a combinar'
  }

  const getJobTypeLabel = (type: string) => {
    const types = {
      'full_time': 'Tempo Integral',
      'part_time': 'Meio Período',
      'contract': 'Contrato',
      'internship': 'Estágio',
      'freelance': 'Freelance'
    }
    return types[type as keyof typeof types] || type
  }

  const getExperienceLevelLabel = (level: string) => {
    const levels = {
      'student': 'Estudante',
      'entry': 'Júnior',
      'mid': 'Pleno',
      'senior': 'Sênior',
      'lead': 'Líder'
    }
    return levels[level as keyof typeof levels] || level
  }

  const getContractTypeLabel = (contractType: string) => {
    const types: { [key: string]: string } = {
      'CLT': 'CLT',
      'PJ': 'PJ',
      'Estágio': 'Estágio',
      'Freelance': 'Freelance'
    }
    return types[contractType] || contractType
  }

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInMs = now.getTime() - date.getTime()
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60))
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60))
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24))
    const diffInWeeks = Math.floor(diffInDays / 7)
    const diffInMonths = Math.floor(diffInDays / 30)
    const diffInYears = Math.floor(diffInDays / 365)

    if (diffInMinutes < 1) return 'agora mesmo'
    if (diffInMinutes < 60) return `${diffInMinutes} ${diffInMinutes === 1 ? 'minuto' : 'minutos'} atrás`
    if (diffInHours < 24) return `${diffInHours} ${diffInHours === 1 ? 'hora' : 'horas'} atrás`
    if (diffInDays < 7) return `${diffInDays} ${diffInDays === 1 ? 'dia' : 'dias'} atrás`
    if (diffInWeeks < 4) return `${diffInWeeks} ${diffInWeeks === 1 ? 'semana' : 'semanas'} atrás`
    if (diffInMonths < 12) return `${diffInMonths} ${diffInMonths === 1 ? 'mês' : 'meses'} atrás`
    return `${diffInYears} ${diffInYears === 1 ? 'ano' : 'anos'} atrás`
  }

  // Escutar mudanças na prop onRefresh para atualizar a lista
  useEffect(() => {
    if (onRefresh !== undefined && onRefresh > 0) {
      if (showOnlyMyJobs && userId) {
        fetchAllCompanyJobsIncludingInactive(userId)
      } else {
        refreshJobs()
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onRefresh])

  // Buscar vagas apropriadas quando showOnlyMyJobs mudar
  useEffect(() => {
    if (showOnlyMyJobs && userId) {
      // Buscar todas as vagas da empresa (incluindo inativas)
      fetchAllCompanyJobsIncludingInactive(userId)
    } else if (!showOnlyMyJobs) {
      // Buscar apenas vagas ativas de todas as empresas
      refreshJobs()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showOnlyMyJobs, userId])

  // Aplicar busca e filtros sempre que jobs, searchQuery ou filters mudarem
  useEffect(() => {
    let list = jobs

    // Busca por título, empresa (company_name) e skills
    if (searchQuery && searchQuery.trim().length > 0) {
      const q = searchQuery.trim().toLowerCase()
      list = list.filter(j =>
        j.title.toLowerCase().includes(q) ||
        (j.company?.company_name || '').toLowerCase().includes(q) ||
        (((j as any).skills as string[] | undefined) || []).some((s: string) => (s || '').toLowerCase().includes(q))
      )
    }

    // Filtros
    if (filters) {
      // Tipo de vaga: mapear etiquetas para job_type quando necessário
      if (filters.jobTypes.length > 0) {
        list = list.filter(j => filters.jobTypes.includes((((j as any).contract_type) || '').toString()))
      }

      // Experiência: aceitar PT-BR e EN
      if (filters.experience.length > 0) {
        const ptToEn: Record<string, string> = { 
          'Estudante': 'student',
          'Júnior': 'entry', 
          'Pleno': 'mid', 
          'Sênior': 'senior', 
          'Pleno/Sênior': 'lead' 
        }
        list = list.filter(j => {
          const level = (j.experience_level || '').toString()
          return filters.experience.some(f => f === level || ptToEn[f] === level)
        })
      }

      // Modalidade
      if (filters.modality.length > 0) {
        list = list.filter(j => filters.modality.includes((((j as any).modality) || '').toString()))
      }

      // Faixa Salarial (simples)
      if (filters.salaryRange.length > 0) {
        const inRange = (min?: number | null, max?: number | null, tag?: string) => {
          const lo = typeof min === 'number' ? min : undefined
          const hi = typeof max === 'number' ? max : undefined
          switch (tag) {
            case 'Até R$ 3.000':
              return (lo ?? 0) <= 3000 && (hi ?? 3000) <= 3000
            case 'R$ 3.000 - R$ 6.000':
              return (lo ?? 3000) <= 6000 && (hi ?? 6000) >= 3000
            case 'R$ 6.000 - R$ 10.000':
              return (lo ?? 6000) <= 10000 && (hi ?? 10000) >= 6000
            case 'Acima de R$ 10.000':
              return (lo ?? 0) >= 10000 || (hi ?? 0) >= 10000
            default:
              return true
          }
        }
        list = list.filter(j => filters.salaryRange.some(tag => inRange(j.salary_min as any, j.salary_max as any, tag)))
      }
    }

    setVisibleJobs(list)
  }, [jobs, searchQuery, filters, showOnlyMyJobs, userId])

  if (loading) {
    return (
      <div className="space-y-6">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="bg-gray-900 border-gray-800">
            <CardHeader>
              <div className="animate-pulse">
                <div className="h-6 bg-gray-700 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-700 rounded w-1/2"></div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="animate-pulse space-y-2">
                <div className="h-4 bg-gray-700 rounded w-full"></div>
                <div className="h-4 bg-gray-700 rounded w-2/3"></div>
                <div className="h-4 bg-gray-700 rounded w-1/2"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Indicador de visualização filtrada */}
      {showOnlyMyJobs && (
        <div className="bg-purple-600/20 border border-purple-600/30 rounded-lg p-4">
          <p className="text-purple-300 font-medium">
            📋 Exibindo apenas suas vagas ({visibleJobs.length})
          </p>
        </div>
      )}

      {visibleJobs.length === 0 ? (
        <div className="text-center py-12">
          <Briefcase className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-lg">
            {showOnlyMyJobs 
              ? 'Você ainda não criou nenhuma vaga'
              : 'Nenhuma vaga disponível no momento'
            }
          </p>
          <p className="text-gray-500 text-sm mt-2">
            {showOnlyMyJobs
              ? 'Crie sua primeira vaga para começar!'
              : 'Volte mais tarde para ver novas oportunidades!'
            }
          </p>
        </div>
      ) : (
        visibleJobs.map((job) => (
          <Card key={job.id} className="bg-[#1A1A2E] border-gray-800 hover:border-gray-700 transition-colors rounded-xl">
            <CardContent className="p-6">
              {/* Header Section */}
              <div className="flex items-start gap-4 mb-4">
                {/* Company Logo - Quadrado roxo com inicial */}
                <button
                  onClick={() => window.open(`/profile?id=${job.company_id}`, '_blank')}
                  className="w-12 h-12 bg-[#8A2BE2] rounded-xl flex items-center justify-center text-white font-bold text-xl flex-shrink-0 hover:bg-[#7A1BD2] transition-colors cursor-pointer"
                >
                  {(job.company?.company_name || 'Empresa').charAt(0).toUpperCase()}
                </button>

                {/* Job Title and Company Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <button
                      onClick={() => window.open(`/job/${job.id}`, '_blank')}
                      className="text-xl font-bold text-white hover:text-purple-400 hover:underline transition-colors cursor-pointer text-left"
                    >
                      {job.title}
                    </button>
                    {/* Badge de status (apenas para minhas vagas) */}
                    {showOnlyMyJobs && (
                      <Badge 
                        variant={(job as any).is_active ? "default" : "secondary"}
                        className={(job as any).is_active 
                          ? "bg-green-600 text-white" 
                          : "bg-gray-600 text-gray-300"
                        }
                      >
                        {(job as any).is_active ? 'Ativa' : 'Inativa'}
                      </Badge>
                    )}
                  </div>
                  
                  {/* Company details row */}
                  <div className="flex items-center gap-4 text-sm text-gray-400 mb-3">
                    <button
                      onClick={() => window.open(`/profile?id=${job.company_id}`, '_blank')}
                      className="text-purple-400 hover:text-purple-300 hover:underline transition-colors cursor-pointer"
                    >
                      {job.company?.company_name || 'Empresa'}
                    </button>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      <span>{job.location || 'Remoto'}</span>
                    </div>
                    <span>{getJobTypeLabel(job.job_type)}</span>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{getTimeAgo(job.created_at)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              <p className="text-white text-base mb-4 leading-relaxed">{job.description}</p>

              {/* Skills Tags - Pílulas roxas escuras */}
              {job.technologies && job.technologies.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {job.technologies.slice(0, 5).map((tech, index) => (
                    <Badge 
                      key={index} 
                      className="bg-[#5C2D91] text-white border-0 rounded-full px-3 py-1 text-sm font-normal"
                    >
                      {tech}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Habilidades Tags - Pílulas roxas claras */}
              {job.skills && job.skills.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {job.skills.slice(0, 5).map((skill: string, index: number) => (
                    <Badge 
                      key={index} 
                      className="bg-purple-600/20 text-purple-400 border-purple-500/30 rounded-full px-3 py-1 text-sm font-normal"
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Salary and Details Row */}
              <div className="flex items-center gap-4 text-white mb-6">
                <div className="flex items-center gap-1">
                  <Banknote className="w-4 h-4" />
                  <span className="font-medium">{formatSalary(job.salary_min, job.salary_max)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  <span>{getExperienceLevelLabel(job.experience_level)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Briefcase className="w-4 h-4" />
                  <span>{job.modality || 'Presencial'}</span>
                </div>
                {job.contract_type && (
                  <div className="flex items-center gap-1">
                    <FileText className="w-4 h-4" />
                    <span>{getContractTypeLabel(job.contract_type)}</span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                {showOnlyMyJobs && isJobOwner(job) ? (
                  // Modo "Gerenciar minhas Vagas" - Mostrar botões de gerenciamento
                  <div className="flex flex-col gap-3">
                    {/* Botão Ver Vaga Completa */}
                    <Button 
                      onClick={() => window.open(`/job/${job.id}`, '_blank')}
                      variant="outline"
                      className="border-purple-600 text-purple-400 hover:bg-purple-600/10 rounded-lg px-6 py-2 flex items-center gap-2 justify-center"
                    >
                      Ver Vaga Completa
                    </Button>

                    {/* Botão Ver Candidatos */}
                    <Button 
                      onClick={() => {
                        console.log('🔍 DEBUG - Job data:', {
                          id: job.id,
                          title: job.title,
                          applications_count: job.applications_count,
                          applications_count_type: typeof job.applications_count
                        })
                        handleViewApplicants(job)
                      }}
                      className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg px-6 py-2 flex items-center gap-2 justify-center"
                    >
                      <Users className="w-4 h-4" />
                      Ver Candidatos ({job.applications_count || 0})
                    </Button>

                    {/* Botões de Ação */}
                    <div className="flex gap-3">
                      {(job as any).is_active ? (
                        <>
                          <Button 
                            onClick={() => handleDeactivateClick(job)}
                            variant="outline" 
                            className="border-amber-500 text-amber-500 hover:bg-amber-500/10 rounded-lg px-6 py-2 flex items-center gap-2 flex-1"
                          >
                            <XCircle className="w-4 h-4" />
                            Desativar
                          </Button>
                          <Button 
                            onClick={() => handleDeleteClick(job)}
                            variant="outline" 
                            className="border-red-500 text-red-500 hover:bg-red-500/10 rounded-lg px-6 py-2 flex items-center gap-2 flex-1"
                          >
                            <Trash2 className="w-4 h-4" />
                            Deletar
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button 
                            onClick={() => handleReactivateClick(job)}
                            variant="outline" 
                            className="border-green-500 text-green-500 hover:bg-green-500/10 rounded-lg px-6 py-2 flex items-center gap-2 flex-1"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Reativar
                          </Button>
                          <Button 
                            onClick={() => handleDeleteClick(job)}
                            variant="outline" 
                            className="border-red-500 text-red-500 hover:bg-red-500/10 rounded-lg px-6 py-2 flex items-center gap-2 flex-1"
                          >
                            <Trash2 className="w-4 h-4" />
                            Deletar
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  // Modo "Ver Todas as Vagas" - Mostrar botão de visualização para todos os usuários
                  <div className="flex gap-3">
                    <Button 
                      onClick={() => window.open(`/job/${job.id}`, '_blank')}
                      variant="outline"
                      className="border-purple-600 text-purple-400 hover:bg-purple-600/10 rounded-lg px-6 py-2 flex items-center gap-2"
                    >
                      Ver Vaga Completa
                    </Button>
                    {!isCompany && (
                      <Button 
                        onClick={() => handleApplyClick(job)}
                        disabled={applyingJobs.has(job.id) || appliedJobs.has(job.id)}
                        className={`${
                          appliedJobs.has(job.id)
                            ? 'bg-green-600 hover:bg-green-700'
                            : 'bg-[#8A2BE2] hover:bg-[#7A1BD2]'
                        } text-white font-semibold rounded-lg px-6 py-2`}
                      >
                        {applyingJobs.has(job.id)
                          ? 'Candidatando...'
                          : appliedJobs.has(job.id)
                          ? 'Candidatado'
                          : 'Candidatar-se'
                        }
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))
      )}

      {/* Modal de Confirmação de Exclusão */}
      {jobToDelete && (
        <DeleteJobModal
          open={deleteModalOpen}
          onOpenChange={setDeleteModalOpen}
          onConfirm={handleDeleteConfirm}
          jobTitle={jobToDelete.title}
          isDeleting={isDeleting}
        />
      )}

      {/* Modal de Confirmação de Ativar/Desativar */}
      {jobToToggle && (
        <ToggleJobStatusModal
          open={toggleStatusModalOpen}
          onOpenChange={setToggleStatusModalOpen}
          onConfirm={handleToggleStatusConfirm}
          isActivating={!(jobToToggle as any).is_active}
          jobTitle={jobToToggle.title}
          isProcessing={isTogglingStatus}
        />
      )}

      {/* Modal de Lista de Candidatos */}
      {selectedJobForApplicants && (
        <ApplicantsListModal
          open={applicantsModalOpen}
          onOpenChange={setApplicantsModalOpen}
          jobId={selectedJobForApplicants.id}
          jobTitle={selectedJobForApplicants.title}
        />
      )}

      {/* Modal de Confirmação de Candidatura */}
      {jobToApply && (
        <ApplyConfirmationModal
          open={applyConfirmationModalOpen}
          onOpenChange={setApplyConfirmationModalOpen}
          onConfirm={handleApplyConfirm}
          jobTitle={jobToApply.title}
          companyName={jobToApply.company?.company_name || 'Empresa'}
          location={jobToApply.location}
          isApplying={applyingJobs.has(jobToApply.id)}
        />
      )}
    </div>
  )
}
