"use client"

import { useState, useEffect, useRef } from "react"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { X, Search, Check } from "lucide-react"
import { useSkills, Skill } from "@/hooks/use-skills"

interface SkillsSelectorProps {
  selectedSkills: Skill[]
  onSkillsChange: (skills: Skill[]) => void
  maxSkills?: number
}

export function SkillsSelector({ selectedSkills, onSkillsChange, maxSkills = 10 }: SkillsSelectorProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<Skill[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)
  const { searchSkills } = useSkills()

  // Buscar habilidades quando a query mudar
  useEffect(() => {
    const performSearch = async () => {
      if (searchQuery.trim().length < 2) {
        setSearchResults([])
        setShowResults(false)
        return
      }

      setIsSearching(true)
      try {
        const results = await searchSkills(searchQuery)
        // Filtrar habilidades já selecionadas
        const filteredResults = results.filter(
          skill => !selectedSkills.some(selected => selected.id === skill.id)
        )
        setSearchResults(filteredResults)
        setShowResults(true)
      } catch (error) {
        console.error('Erro ao buscar habilidades:', error)
        setSearchResults([])
      } finally {
        setIsSearching(false)
      }
    }

    const timeoutId = setTimeout(performSearch, 300) // Debounce de 300ms
    return () => clearTimeout(timeoutId)
  }, [searchQuery, selectedSkills, searchSkills])

  // Fechar resultados quando clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSkillSelect = (skill: Skill) => {
    if (selectedSkills.length >= maxSkills) return
    
    const newSkills = [...selectedSkills, skill]
    onSkillsChange(newSkills)
    setSearchQuery("")
    setShowResults(false)
  }

  const handleSkillRemove = (skillId: string) => {
    const newSkills = selectedSkills.filter(skill => skill.id !== skillId)
    onSkillsChange(newSkills)
  }

  return (
    <div className="space-y-3">
      {/* Input de busca */}
      <div className="relative" ref={searchRef}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            type="text"
            placeholder="Buscar habilidades..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => searchQuery.length >= 2 && setShowResults(true)}
            className="pl-10"
          />
        </div>

        {/* Resultados da busca */}
        {showResults && searchResults.length > 0 && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto">
            {searchResults.map((skill) => (
              <button
                key={skill.id}
                onClick={() => handleSkillSelect(skill)}
                className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center justify-between border-b border-gray-100 last:border-b-0"
              >
                <div>
                  <div className="font-medium text-gray-900">{skill.name}</div>
                  {skill.category && (
                    <div className="text-sm text-gray-500">{skill.category}</div>
                  )}
                </div>
                <Check className="w-4 h-4 text-green-500" />
              </button>
            ))}
          </div>
        )}

        {/* Mensagem quando não há resultados */}
        {showResults && searchResults.length === 0 && searchQuery.length >= 2 && !isSearching && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg p-4 text-center text-gray-500">
            Nenhuma habilidade encontrada
          </div>
        )}
      </div>

      {/* Habilidades selecionadas */}
      {selectedSkills.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">
              Habilidades selecionadas ({selectedSkills.length}/{maxSkills})
            </span>
            {selectedSkills.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onSkillsChange([])}
                className="text-xs text-gray-500 hover:text-gray-700"
              >
                Limpar todas
              </Button>
            )}
          </div>
          
          <div className="flex flex-wrap gap-2">
            {selectedSkills.map((skill) => (
              <Badge
                key={skill.id}
                variant="secondary"
                className="bg-blue-100 text-blue-800 border-blue-200 flex items-center gap-1"
              >
                {skill.name}
                <button
                  type="button"
                  onClick={() => handleSkillRemove(skill.id)}
                  className="ml-1 hover:bg-blue-200 rounded-full p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Aviso sobre limite */}
      {selectedSkills.length >= maxSkills && (
        <p className="text-sm text-amber-600">
          Máximo de {maxSkills} habilidades selecionadas
        </p>
      )}
    </div>
  )
}
