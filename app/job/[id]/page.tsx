"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { ArrowLeft, MapPin, Clock, Banknote, Users, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { ApplyConfirmationModal } from "@/components/jobs/apply-confirmation-modal"

interface JobPageProps {
  params: { id: string }
}

export default function JobPage({ params }: JobPageProps) {
  const [job, setJob] = useState<any>(null)
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hasApplied, setHasApplied] = useState(false)
  const [isApplying, setIsApplying] = useState(false)
  const [applyConfirmationModalOpen, setApplyConfirmationModalOpen] = useState(false)
  const router = useRouter()
  const supabase = createClient()
  const { toast } = useToast()

  useEffect(() => {
    const loadData = async () => {
      try {
        console.log('🔍 Carregando vaga com ID:', params.id)
        
        // Verificar usuário
        const { data: { user }, error: userError } = await supabase.auth.getUser()
        
        if (userError || !user) {
          console.log('❌ Usuário não autenticado, redirecionando...')
          router.push("/auth/login")
          return
        }

        setUser(user)
        console.log('✅ Usuário autenticado:', user.id)

        // Buscar a vaga - versão mais simples primeiro
        const { data: jobData, error: jobError } = await supabase
          .from("jobs")
          .select(`
            *,
            company:profiles!jobs_company_id_fkey (
              id,
              full_name,
              company_name,
              account_type,
              avatar_url
            )
          `)
          .eq("id", params.id)
          .single()

        console.log('📊 Resultado da consulta:', {
          jobData,
          jobError,
          hasData: !!jobData,
          hasError: !!jobError
        })

        if (jobError) {
          console.error('❌ Erro ao buscar vaga:', jobError)
          setError(`Erro: ${jobError.message}`)
          return
        }

        if (!jobData) {
          console.error('❌ Vaga não encontrada')
          setError('Vaga não encontrada')
          return
        }

        // Verificar se a vaga está ativa
        if (!jobData.is_active) {
          console.log('⚠️ Vaga inativa')
          setError('Esta vaga está inativa')
          return
        }

        if (jobData.deleted_at) {
          console.log('⚠️ Vaga deletada')
          setError('Esta vaga foi removida')
          return
        }

        setJob(jobData)
        console.log('✅ Vaga carregada com sucesso:', jobData.title)

        // Verificar se o usuário já se candidatou
        const { data: application, error: appError } = await supabase
          .from('applications')
          .select('id')
          .eq('job_id', params.id)
          .eq('applicant_id', user.id)
          .single()

        if (appError && appError.code !== 'PGRST116') {
          console.error('Erro ao verificar candidatura:', appError)
        } else {
          setHasApplied(!!application)
          console.log('📋 Status da candidatura:', !!application ? 'Já candidatou' : 'Não candidatou')
        }

      } catch (err) {
        console.error('💥 Erro geral:', err)
        setError('Erro ao carregar vaga')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [params.id, router, supabase])


  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('pt-BR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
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

  const getExperienceLabel = (experience: string) => {
    const levels: { [key: string]: string } = {
      'entry': 'Iniciante',
      'mid': 'Intermediário',
      'senior': 'Sênior',
      'lead': 'Liderança'
    }
    return levels[experience] || experience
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

  const formatSalary = (min?: number, max?: number, currency: string = 'BRL') => {
    if (!min && !max) return 'A combinar'
    
    const formatValue = (value: number) => {
      return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: currency === 'BRL' ? 'BRL' : 'USD'
      }).format(value)
    }

    if (min && max) {
      return `${formatValue(min)} - ${formatValue(max)}`
    } else if (min) {
      return `A partir de ${formatValue(min)}`
    } else if (max) {
      return `Até ${formatValue(max)}`
    }
    
    return 'A combinar'
  }

  const handleBackClick = () => {
    router.push('/jobs')
  }

  const handleApplyClick = () => {
    setApplyConfirmationModalOpen(true)
  }

  const handleApplyConfirm = async (coverLetter?: string) => {
    if (!user || !job) return

    setIsApplying(true)
    try {
      const { data: application, error } = await supabase
        .from('applications')
        .insert({
          job_id: job.id,
          applicant_id: user.id,
          cover_letter: coverLetter || ''
        })
        .select()
        .single()

      if (error) {
        console.error('Erro ao se candidatar:', error)
        toast({
          title: "Erro",
          description: "Não foi possível enviar sua candidatura. Tente novamente.",
          variant: "destructive"
        })
        return
      }

      setHasApplied(true)
      setApplyConfirmationModalOpen(false)
      toast({
        title: "Candidatura Enviada!",
        description: "Sua candidatura foi enviada com sucesso. Boa sorte!",
      })
      console.log('✅ Candidatura enviada:', application)

    } catch (err) {
      console.error('Erro ao se candidatar:', err)
      toast({
        title: "Erro",
        description: "Não foi possível enviar sua candidatura. Tente novamente.",
        variant: "destructive"
      })
    } finally {
      setIsApplying(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen relative overflow-hidden flex items-center justify-center" style={{
        background: 'linear-gradient(135deg, #000000 0%, #0a0a0a 25%, #1a0a1a 50%, #2a0a2a 75%, #000000 100%)'
      }}>
        <div className="text-center">
          <div className="text-white text-xl mb-4">Carregando vaga...</div>
          <div className="text-gray-400">ID: {params.id}</div>
        </div>
      </div>
    )
  }

  if (error || !job) {
    return (
      <div className="min-h-screen relative overflow-hidden flex items-center justify-center" style={{
        background: 'linear-gradient(135deg, #000000 0%, #0a0a0a 25%, #1a0a1a 50%, #2a0a2a 75%, #000000 100%)'
      }}>
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Vaga não encontrada</h1>
          <p className="text-gray-400 mb-2">{error}</p>
          <p className="text-gray-500 text-sm mb-6">ID: {params.id}</p>
          <button
            onClick={() => router.push('/jobs')}
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Voltar para Vagas
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen relative overflow-hidden" style={{
      background: 'linear-gradient(135deg, #000000 0%, #0a0a0a 25%, #1a0a1a 50%, #2a0a2a 75%, #000000 100%)'
    }}>
      {/* Header com botão voltar */}
      <div className="flex items-center gap-4 p-4">
        <button
          onClick={handleBackClick}
          className="text-gray-400 hover:text-white hover:bg-gray-800/50 px-3 py-2 rounded-lg transition-colors flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </button>
      </div>

      <div className="max-w-4xl mx-auto px-4 pb-20">
        {/* Vaga Principal */}
        <div className="bg-gray-800 rounded-2xl overflow-hidden mb-6">
          <div className="p-8">
            {/* Header da Vaga */}
            <div className="flex items-start gap-6 mb-6">
              {/* Logo da Empresa */}
              <div className="w-16 h-16 bg-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
                {(job.company?.company_name || job.company?.full_name || 'E').charAt(0).toUpperCase()}
              </div>

              {/* Informações da Vaga */}
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-white mb-2">{job.title}</h1>
                
                <div className="flex items-center gap-4 text-gray-400 mb-4">
                  <button
                    onClick={() => {
                      console.log('🔍 Clicou no nome da empresa:', {
                        company_id: job.company_id,
                        user_id: user?.id,
                        company_name: job.company?.company_name,
                        full_name: job.company?.full_name
                      })
                      window.open(`/profile?profileId=${job.company_id}`, '_blank')
                    }}
                    className="text-purple-400 hover:text-purple-300 hover:underline transition-colors cursor-pointer font-medium"
                  >
                    {job.company?.company_name || job.company?.full_name || 'Empresa'}
                  </button>
                  
                  {job.location && (
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      <span>{job.location}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{formatDate(job.created_at)}</span>
                  </div>
                </div>

                {/* Badges de Informação */}
                <div className="flex flex-wrap gap-2 mb-6">
                  <Badge className="bg-purple-600/20 text-purple-400 border-purple-500/30">
                    {getJobTypeLabel(job.job_type)}
                  </Badge>
                  <Badge className="bg-blue-600/20 text-blue-400 border-blue-500/30">
                    {getExperienceLabel(job.experience_level)}
                  </Badge>
                  {job.contract_type && (
                    <Badge className="bg-cyan-600/20 text-cyan-400 border-cyan-500/30">
                      {getContractTypeLabel(job.contract_type)}
                    </Badge>
                  )}
                  {job.modality && (
                    <Badge className="bg-green-600/20 text-green-400 border-green-500/30">
                      {job.modality}
                    </Badge>
                  )}
                  {job.remote_allowed && (
                    <Badge className="bg-orange-600/20 text-orange-400 border-orange-500/30">
                      Remoto Permitido
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Descrição da Vaga */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-white mb-4">Descrição da Vaga</h2>
              <div className="text-gray-300 leading-relaxed whitespace-pre-wrap">
                {job.description}
              </div>
            </div>

            {/* Requisitos */}
            {job.requirements && job.requirements.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-white mb-4">Requisitos</h2>
                <ul className="space-y-2">
                  {job.requirements.map((requirement: string, index: number) => (
                    <li key={index} className="flex items-start gap-2 text-gray-300">
                      <span className="text-purple-400 mt-1">•</span>
                      <span>{requirement}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Benefícios */}
            {job.benefits && job.benefits.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-white mb-4">Benefícios</h2>
                <ul className="space-y-2">
                  {job.benefits.map((benefit: string, index: number) => (
                    <li key={index} className="flex items-start gap-2 text-gray-300">
                      <span className="text-green-400 mt-1">•</span>
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Habilidades/Skills */}
            {job.skills && job.skills.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-white mb-4">Habilidades Necessárias</h2>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((skill: string, index: number) => (
                    <Badge 
                      key={index}
                      className="bg-purple-600/20 text-purple-400 border-purple-500/30"
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Stack Tecnológica */}
            {job.technologies && job.technologies.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-white mb-4">Tecnologias</h2>
                <div className="flex flex-wrap gap-2">
                  {job.technologies.map((tech: string, index: number) => (
                    <Badge 
                      key={index}
                      className="bg-gray-700 text-gray-300 border-gray-600"
                    >
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Informações Adicionais */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {/* Salário */}
              <div className="bg-gray-900/50 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Banknote className="w-5 h-5 text-green-400" />
                  <h3 className="text-white font-medium">Salário</h3>
                </div>
                <p className="text-gray-300">{formatSalary(job.salary_min, job.salary_max, job.currency)}</p>
              </div>

              {/* Candidatos */}
              <div className="bg-gray-900/50 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="w-5 h-5 text-blue-400" />
                  <h3 className="text-white font-medium">Candidatos</h3>
                </div>
                <p className="text-gray-300">{job.applications_count || 0} candidatos</p>
              </div>
            </div>

            {/* Data de Expiração */}
            {job.expires_at && (
              <div className="bg-amber-900/20 border border-amber-500/30 rounded-lg p-4 mb-6">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-amber-400" />
                  <span className="text-amber-400 font-medium">Vaga expira em {formatDate(job.expires_at)}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Botões de Ação */}
        <div className="flex gap-4 justify-center">
          <Button
            onClick={() => router.push('/jobs')}
            variant="outline"
            className="border-gray-600 text-gray-300 hover:bg-gray-800"
          >
            Voltar para Vagas
          </Button>
          
          {/* Só mostrar botão de candidatura se não for o criador da vaga */}
          {user && job && user.id !== job.company_id && (
            hasApplied ? (
              <Button
                disabled
                className="bg-green-600 text-white cursor-not-allowed"
              >
                Candidatado
              </Button>
            ) : (
              <Button
                onClick={handleApplyClick}
                disabled={isApplying}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                {isApplying ? 'Candidatando...' : 'Candidatar-se'}
              </Button>
            )
          )}
        </div>
      </div>

      {/* Modal de Confirmação de Candidatura */}
      {job && (
        <ApplyConfirmationModal
          open={applyConfirmationModalOpen}
          onOpenChange={setApplyConfirmationModalOpen}
          onConfirm={handleApplyConfirm}
          jobTitle={job.title}
          companyName={job.company?.company_name || job.company?.full_name || 'Empresa'}
          location={job.location}
          isApplying={isApplying}
        />
      )}
    </div>
  )
}