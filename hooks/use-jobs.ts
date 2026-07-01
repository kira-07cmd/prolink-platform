"use client"

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Job, CreateJobData, Application, CreateApplicationData } from '@/lib/types'
import { useToast } from '@/hooks/use-toast'

export function useJobs(userId?: string) {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const supabase = createClient()
  const { toast } = useToast()

  // Buscar vagas ativas
  const fetchJobs = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const { data, error } = await supabase
        .from('jobs')
        .select(`
          *,
          company:profiles(*),
          applications_count
        `)
        .eq('is_active', true)
        .order('created_at', { ascending: false })

      if (error) throw error

      setJobs(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar vagas')
      toast({
        title: "Erro",
        description: "Não foi possível carregar as vagas",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  // Buscar todas as vagas da empresa (incluindo inativas) para gerenciamento
  const fetchAllCompanyJobsIncludingInactive = async (companyId: string) => {
    setLoading(true)
    setError(null)
    
    try {
      const { data, error } = await supabase
        .from('jobs')
        .select(`
          *,
          company:profiles(*),
          applications_count
        `)
        .eq('company_id', companyId)
        .order('created_at', { ascending: false })

      if (error) throw error

      setJobs(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar suas vagas')
      toast({
        title: "Erro",
        description: "Não foi possível carregar suas vagas",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  // Criar nova vaga (apenas para empresas)
  const createJob = async (data: CreateJobData) => {
    if (!userId) {
      toast({
        title: "Erro",
        description: "Você precisa estar logado para criar uma vaga",
        variant: "destructive"
      })
      return
    }

    setLoading(true)
    setError(null)
    
    try {
      const { data: job, error } = await supabase
        .from('jobs')
        .insert({
          company_id: userId,
          ...data
        })
        .select(`
          *,
          company:profiles(*),
          applications_count
        `)
        .single()

      if (error) throw error

      toast({
        title: "Sucesso",
        description: "Vaga criada com sucesso!"
      })

      // Adicionar a nova vaga ao início da lista
      setJobs(prev => [job, ...prev])
      
      return job
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao criar vaga'
      setError(errorMessage)
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive"
      })
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Candidatar-se a uma vaga
  const applyToJob = async (data: CreateApplicationData) => {
    if (!userId) {
      toast({
        title: "Erro",
        description: "Você precisa estar logado para se candidatar",
        variant: "destructive"
      })
      return
    }

    setLoading(true)
    setError(null)
    
    try {
      console.log('🎯 Candidatando-se à vaga:', {
        job_id: data.job_id,
        applicant_id: userId,
        cover_letter: data.cover_letter
      })

      // Verificar count antes
      const { data: jobBefore, error: jobError } = await supabase
        .from('jobs')
        .select('applications_count')
        .eq('id', data.job_id)
        .single()

      if (jobError) {
        console.error('❌ Erro ao buscar job antes:', jobError)
      } else {
        console.log('📊 Count antes da candidatura:', jobBefore?.applications_count)
      }

      const { data: application, error } = await supabase
        .from('applications')
        .insert({
          job_id: data.job_id,
          applicant_id: userId,
          cover_letter: data.cover_letter
        })
        .select()
        .single()

      if (error) {
        console.error('❌ Erro ao inserir candidatura:', error)
        throw error
      }

      console.log('✅ Candidatura inserida:', application)

      // Verificar count depois
      const { data: jobAfter, error: jobAfterError } = await supabase
        .from('jobs')
        .select('applications_count')
        .eq('id', data.job_id)
        .single()

      if (jobAfterError) {
        console.error('❌ Erro ao buscar job depois:', jobAfterError)
      } else {
        console.log('📊 Count depois da candidatura:', jobAfter?.applications_count)
        
        if (jobBefore && jobAfter) {
          if (jobAfter.applications_count === jobBefore.applications_count + 1) {
            console.log('✅ TRIGGER FUNCIONOU! Count aumentou corretamente')
          } else {
            console.log('❌ TRIGGER NÃO FUNCIONOU! Count não aumentou')
            console.log('   Antes:', jobBefore.applications_count)
            console.log('   Depois:', jobAfter.applications_count)
          }
        }
      }

      toast({
        title: "Sucesso",
        description: "Candidatura enviada com sucesso!"
      })

      return application
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao se candidatar'
      console.error('💥 Erro no processo de candidatura:', err)
      setError(errorMessage)
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive"
      })
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Verificar se já se candidatou a uma vaga
  const hasApplied = async (jobId: string): Promise<boolean> => {
    if (!userId) return false
    
    try {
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

  // Buscar candidaturas do usuário
  const fetchUserApplications = async (): Promise<Application[]> => {
    if (!userId) return []
    
    try {
      const { data, error } = await supabase
        .from('applications')
        .select(`
          *,
          job:jobs(
            *,
            company:profiles!jobs_company_id_fkey(
              id,
              full_name,
              company_name,
              account_type,
              avatar_url
            )
          ),
          applicant:profiles(*)
        `)
        .eq('applicant_id', userId)
        .order('created_at', { ascending: false })

      if (error) throw error

      return data || []
    } catch (err) {
      console.error('Erro ao buscar candidaturas:', err)
      return []
    }
  }

  // Buscar vagas da empresa
  const fetchCompanyJobs = async (companyId: string): Promise<Job[]> => {
    try {
      const { data, error } = await supabase
        .from('jobs')
        .select(`
          *,
          company:profiles(*),
          applications_count
        `)
        .eq('company_id', companyId)
        .order('created_at', { ascending: false })

      if (error) throw error

      return data || []
    } catch (err) {
      console.error('Erro ao buscar vagas da empresa:', err)
      return []
    }
  }

  // Deletar vaga (soft delete usando função PostgreSQL que bypassa RLS)
  const deleteJob = async (jobId: string) => {
    if (!userId) {
      toast({
        title: "Erro",
        description: "Você precisa estar logado para deletar uma vaga",
        variant: "destructive"
      })
      return
    }

    setLoading(true)
    setError(null)
    
    try {
      console.log('🗑️ Deletando vaga (usando função soft_delete_job):', jobId)
      console.log('👤 User ID:', userId)
      
      // Chamar função PostgreSQL que faz soft delete com deleted_at
      // Esta função bypassa RLS usando SECURITY DEFINER
      const { data, error } = await supabase
        .rpc('soft_delete_job', {
          job_id: jobId,
          user_id: userId
        })

      console.log('📊 Resultado da função:', { data, error })

      if (error) {
        console.error('❌ Erro ao chamar função:', error)
        
        // Fallback: Se a função não existir, usar is_active
        // PGRST202 = função não encontrada no PostgREST
        // 42883 = função não existe no PostgreSQL
        if (error.code === 'PGRST202' || error.code === '42883' || error.message?.includes('function') || error.message?.includes('soft_delete_job')) {
          console.log('⚠️ Função soft_delete_job não existe no banco de dados')
          console.log('⚠️ Execute o script: FIX_DELETE_JOB_FUNCTION.md')
          console.log('⚠️ Usando fallback temporário (is_active = false)...')
          
          const fallbackResult = await supabase
            .from('jobs')
            .update({ is_active: false })
            .eq('id', jobId)
            .eq('company_id', userId)
            .select()
          
          if (fallbackResult.error) throw fallbackResult.error
          if (!fallbackResult.data || fallbackResult.data.length === 0) {
            throw new Error('Vaga não encontrada ou você não tem permissão')
          }
          
          console.log('✅ Fallback funcionou (is_active = false)')
          console.log('⚠️ IMPORTANTE: Execute o script FIX_DELETE_JOB_FUNCTION.md para usar soft delete correto')
        } else {
          throw error
        }
      } else if (data && data.length > 0) {
        console.log('✅✅✅ FUNÇÃO FUNCIONOU - deleted_at foi definido!')
        console.log('🔍 Verificação:')
        console.log('  - deleted_at:', data[0].deleted_at)
        console.log('  - is_active:', data[0].is_active)
        console.log('  - title:', data[0].title)
      }

      toast({
        title: "Sucesso",
        description: "Vaga removida com sucesso!"
      })

      // Remover a vaga da lista local
      setJobs(prev => prev.filter(job => job.id !== jobId))
      
      return true
    } catch (err) {
      console.error('💥 Erro no processo de delete:', err)
      const errorMessage = err instanceof Error ? err.message : 'Erro ao deletar vaga'
      setError(errorMessage)
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive"
      })
      throw err
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchJobs()
  }, [])

  // Desativar vaga manualmente (sem deletar)
  const deactivateJob = async (jobId: string) => {
    if (!userId) {
      toast({
        title: "Erro",
        description: "Você precisa estar logado para desativar uma vaga",
        variant: "destructive"
      })
      return
    }

    setLoading(true)
    setError(null)
    
    try {
      const { data, error } = await supabase
        .from('jobs')
        .update({ is_active: false })
        .eq('id', jobId)
        .eq('company_id', userId)
        .select()

      if (error) throw error

      if (!data || data.length === 0) {
        throw new Error('Vaga não encontrada ou você não tem permissão para desativá-la')
      }

      toast({
        title: "Sucesso",
        description: "Vaga desativada com sucesso!"
      })

      // Atualizar a vaga na lista local
      setJobs(prev => prev.map(job => 
        job.id === jobId ? { ...job, is_active: false } : job
      ))
      
      return true
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao desativar vaga'
      setError(errorMessage)
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive"
      })
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Reativar vaga
  const reactivateJob = async (jobId: string) => {
    if (!userId) {
      toast({
        title: "Erro",
        description: "Você precisa estar logado para reativar uma vaga",
        variant: "destructive"
      })
      return
    }

    setLoading(true)
    setError(null)
    
    try {
      const { data, error } = await supabase
        .from('jobs')
        .update({ is_active: true })
        .eq('id', jobId)
        .eq('company_id', userId)
        .select()

      if (error) throw error

      if (!data || data.length === 0) {
        throw new Error('Vaga não encontrada ou você não tem permissão para reativá-la')
      }

      toast({
        title: "Sucesso",
        description: "Vaga reativada com sucesso!"
      })

      // Atualizar a vaga na lista local
      setJobs(prev => prev.map(job => 
        job.id === jobId ? { ...job, is_active: true } : job
      ))
      
      return true
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao reativar vaga'
      setError(errorMessage)
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive"
      })
      throw err
    } finally {
      setLoading(false)
    }
  }

  return {
    jobs,
    loading,
    error,
    createJob,
    applyToJob,
    deleteJob,
    deactivateJob,
    reactivateJob,
    hasApplied,
    fetchUserApplications,
    fetchCompanyJobs,
    fetchAllCompanyJobsIncludingInactive,
    refetch: fetchJobs,
    refreshJobs: fetchJobs
  }
}
