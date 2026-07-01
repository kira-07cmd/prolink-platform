"use client"

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useToast } from '@/hooks/use-toast'

export interface Skill {
  id: string
  name: string
  category: string
  created_at: string
  updated_at: string
}

export function useSkills() {
  const [skills, setSkills] = useState<Skill[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const supabase = createClient()
  const { toast } = useToast()

  // Buscar todas as habilidades
  const fetchSkills = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const { data, error } = await supabase
        .from('skills')
        .select('*')
        .order('name', { ascending: true })

      if (error) throw error

      setSkills(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar habilidades')
      toast({
        title: "Erro",
        description: "Não foi possível carregar as habilidades",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  // Buscar habilidades por nome
  const searchSkills = async (query: string): Promise<Skill[]> => {
    if (!query.trim()) return []
    
    try {
      const { data, error } = await supabase
        .from('skills')
        .select('*')
        .ilike('name', `%${query.trim()}%`)
        .order('name', { ascending: true })
        .limit(10)

      if (error) throw error

      return data || []
    } catch (err) {
      console.error('Erro ao buscar habilidades:', err)
      return []
    }
  }

  // Buscar habilidades por categoria
  const getSkillsByCategory = (category: string): Skill[] => {
    return skills.filter(skill => skill.category === category)
  }

  // Obter todas as categorias
  const getCategories = (): string[] => {
    const categories = [...new Set(skills.map(skill => skill.category))]
    return categories.filter(Boolean).sort()
  }

  useEffect(() => {
    fetchSkills()
  }, [])

  return {
    skills,
    loading,
    error,
    searchSkills,
    getSkillsByCategory,
    getCategories,
    refetch: fetchSkills
  }
}
