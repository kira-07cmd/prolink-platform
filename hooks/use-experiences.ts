"use client"

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useToast } from '@/hooks/use-toast'

export interface Experience {
  id: string
  user_id: string
  company_name: string
  position: string
  description?: string
  start_date: string
  end_date?: string
  is_current: boolean
  location?: string
  created_at: string
  updated_at: string
}

export interface CreateExperienceData {
  company_name: string
  position: string
  description?: string
  start_date: string
  end_date?: string
  is_current: boolean
  location?: string
}

export function useExperiences(userId?: string) {
  const [experiences, setExperiences] = useState<Experience[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const supabase = createClient()
  const { toast } = useToast()

  // Buscar experiências do usuário
  const fetchExperiences = async () => {
    if (!userId) return
    
    setLoading(true)
    setError(null)
    
    try {
      const { data, error } = await supabase
        .from('experiences')
        .select('*')
        .eq('user_id', userId)
        .order('start_date', { ascending: false })

      if (error) throw error

      setExperiences(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar experiências')
      console.error('Erro ao buscar experiências:', err)
    } finally {
      setLoading(false)
    }
  }

  // Adicionar nova experiência
  const addExperience = async (data: CreateExperienceData) => {
    if (!userId) return
    
    setLoading(true)
    setError(null)
    
    try {
      const { data: experience, error } = await supabase
        .from('experiences')
        .insert({
          user_id: userId,
          ...data
        })
        .select()
        .single()

      if (error) throw error

      setExperiences(prev => [experience, ...prev])
      
      toast({
        title: "Sucesso",
        description: "Experiência adicionada com sucesso!"
      })
      
      return experience
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao adicionar experiência'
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

  // Atualizar experiência
  const updateExperience = async (id: string, data: Partial<CreateExperienceData>) => {
    setLoading(true)
    setError(null)
    
    try {
      const { data: experience, error } = await supabase
        .from('experiences')
        .update(data)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      setExperiences(prev => 
        prev.map(exp => exp.id === id ? experience : exp)
      )
      
      toast({
        title: "Sucesso",
        description: "Experiência atualizada com sucesso!"
      })
      
      return experience
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao atualizar experiência'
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

  // Deletar experiência
  const deleteExperience = async (id: string) => {
    setLoading(true)
    setError(null)
    
    try {
      const { error } = await supabase
        .from('experiences')
        .delete()
        .eq('id', id)

      if (error) throw error

      setExperiences(prev => prev.filter(exp => exp.id !== id))
      
      toast({
        title: "Sucesso",
        description: "Experiência removida com sucesso!"
      })
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao remover experiência'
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
      fetchExperiences()
    }
  }, [userId])

  return {
    experiences,
    loading,
    error,
    addExperience,
    updateExperience,
    deleteExperience,
    refetch: fetchExperiences
  }
}
