"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

interface JobsFiltersProps {
  onFiltersChange: (filters: JobFilters) => void
}

export interface JobFilters {
  jobTypes: string[]
  experience: string[]
  modality: string[]
  salaryRange: string[]
}

export function JobsFilters({ onFiltersChange }: JobsFiltersProps) {
  const [filters, setFilters] = useState<JobFilters>({
    jobTypes: [],
    experience: [],
    modality: [],
    salaryRange: []
  })

  const handleFilterChange = (category: keyof JobFilters, value: string, checked: boolean) => {
    const newFilters = { ...filters }
    
    if (checked) {
      newFilters[category] = [...newFilters[category], value]
    } else {
      newFilters[category] = newFilters[category].filter(item => item !== value)
    }
    
    setFilters(newFilters)
    onFiltersChange(newFilters)
  }

  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader>
        <CardTitle className="text-white">Filtros</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Tipo de Vaga */}
        <div>
          <h3 className="text-white font-medium mb-3">Tipo de Vaga</h3>
          <div className="space-y-2">
            {['CLT', 'PJ', 'Estágio', 'Freelance'].map((type) => (
              <div key={type} className="flex items-center space-x-2">
                <Checkbox
                  id={`job-type-${type}`}
                  checked={filters.jobTypes.includes(type)}
                  onCheckedChange={(checked) => 
                    handleFilterChange('jobTypes', type, checked as boolean)
                  }
                  className="data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
                />
                <Label htmlFor={`job-type-${type}`} className="text-gray-300">
                  {type}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* Experiência */}
        <div>
          <h3 className="text-white font-medium mb-3">Experiência</h3>
          <div className="space-y-2">
            {['Estudante', 'Júnior', 'Pleno', 'Sênior'].map((level) => (
              <div key={level} className="flex items-center space-x-2">
                <Checkbox
                  id={`experience-${level}`}
                  checked={filters.experience.includes(level)}
                  onCheckedChange={(checked) => 
                    handleFilterChange('experience', level, checked as boolean)
                  }
                  className="data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
                />
                <Label htmlFor={`experience-${level}`} className="text-gray-300">
                  {level}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* Modalidade */}
        <div>
          <h3 className="text-white font-medium mb-3">Modalidade</h3>
          <div className="space-y-2">
            {['Remoto', 'Híbrido', 'Presencial'].map((modality) => (
              <div key={modality} className="flex items-center space-x-2">
                <Checkbox
                  id={`modality-${modality}`}
                  checked={filters.modality.includes(modality)}
                  onCheckedChange={(checked) => 
                    handleFilterChange('modality', modality, checked as boolean)
                  }
                  className="data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
                />
                <Label htmlFor={`modality-${modality}`} className="text-gray-300">
                  {modality}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* Faixa Salarial */}
        <div>
          <h3 className="text-white font-medium mb-3">Faixa Salarial</h3>
          <div className="space-y-2">
            {['Até R$ 3.000', 'R$ 3.000 - R$ 6.000', 'R$ 6.000 - R$ 10.000', 'Acima de R$ 10.000'].map((range) => (
              <div key={range} className="flex items-center space-x-2">
                <Checkbox
                  id={`salary-${range}`}
                  checked={filters.salaryRange.includes(range)}
                  onCheckedChange={(checked) => 
                    handleFilterChange('salaryRange', range, checked as boolean)
                  }
                  className="data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
                />
                <Label htmlFor={`salary-${range}`} className="text-gray-300">
                  {range}
                </Label>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
