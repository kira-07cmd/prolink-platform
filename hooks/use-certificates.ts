"use client"

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useToast } from '@/hooks/use-toast'

export interface Certificate {
  id: string
  user_id: string
  name: string
  issuing_organization: string
  issue_date: string
  expiry_date?: string
  credential_id?: string
  credential_url?: string
  created_at: string
  updated_at: string
}

export interface CreateCertificateData {
  name: string
  issuing_organization: string
  issue_date: string
  expiry_date?: string
  credential_id?: string
  credential_url?: string
}

export function useCertificates(userId?: string) {
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const supabase = createClient()
  const { toast } = useToast()

  // Buscar certificados do usuário
  const fetchCertificates = async () => {
    if (!userId) return
    
    setLoading(true)
    setError(null)
    
    try {
      const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .eq('user_id', userId)
        .order('issue_date', { ascending: false })

      if (error) throw error

      setCertificates(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar certificados')
      console.error('Erro ao buscar certificados:', err)
    } finally {
      setLoading(false)
    }
  }

  // Adicionar novo certificado
  const addCertificate = async (data: CreateCertificateData) => {
    if (!userId) return
    
    setLoading(true)
    setError(null)
    
    try {
      const { data: certificate, error } = await supabase
        .from('certificates')
        .insert({
          user_id: userId,
          ...data
        })
        .select()
        .single()

      if (error) throw error

      setCertificates(prev => [certificate, ...prev])
      
      toast({
        title: "Sucesso",
        description: "Certificado adicionado com sucesso!"
      })
      
      return certificate
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao adicionar certificado'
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

  // Atualizar certificado
  const updateCertificate = async (id: string, data: Partial<CreateCertificateData>) => {
    setLoading(true)
    setError(null)
    
    try {
      const { data: certificate, error } = await supabase
        .from('certificates')
        .update(data)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      setCertificates(prev => 
        prev.map(cert => cert.id === id ? certificate : cert)
      )
      
      toast({
        title: "Sucesso",
        description: "Certificado atualizado com sucesso!"
      })
      
      return certificate
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao atualizar certificado'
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

  // Deletar certificado
  const deleteCertificate = async (id: string) => {
    setLoading(true)
    setError(null)
    
    try {
      const { error } = await supabase
        .from('certificates')
        .delete()
        .eq('id', id)

      if (error) throw error

      setCertificates(prev => prev.filter(cert => cert.id !== id))
      
      toast({
        title: "Sucesso",
        description: "Certificado removido com sucesso!"
      })
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao remover certificado'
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
    if (userId) {
      fetchCertificates()
    }
  }, [userId])

  return {
    certificates,
    loading,
    error,
    addCertificate,
    updateCertificate,
    deleteCertificate,
    refetch: fetchCertificates
  }
}
