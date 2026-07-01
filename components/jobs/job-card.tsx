"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MapPin, Clock, User, Building, Heart } from "lucide-react"

interface JobCardProps {
  job: {
    id: string
    title: string
    company: string
    companyLogo?: string
    location: string
    contractType: string
    postedAt: string
    description: string
    skills: string[]
    salaryRange: string
    experience: string
    modality: string
  }
  onApply: (jobId: string) => void
  onSave: (jobId: string) => void
}

export function JobCard({ job, onApply, onSave }: JobCardProps) {
  return (
    <Card className="bg-[#1A1A2E] border-gray-800 hover:border-gray-700 transition-colors rounded-xl">
      <CardContent className="p-6">
        {/* Header Section */}
        <div className="flex items-start gap-4 mb-4">
          {/* Company Logo - Quadrado roxo com inicial */}
          <button
            onClick={() => window.open(`/profile?company=${encodeURIComponent(job.company)}`, '_blank')}
            className="w-12 h-12 bg-[#8A2BE2] rounded-xl flex items-center justify-center text-white font-bold text-xl flex-shrink-0 hover:bg-[#7A1BD2] transition-colors cursor-pointer"
          >
            {job.company.charAt(0).toUpperCase()}
          </button>

          {/* Job Title and Company Info */}
          <div className="flex-1">
            <h3 className="text-xl font-bold text-white mb-2">{job.title}</h3>
            
            {/* Company details row */}
            <div className="flex items-center gap-4 text-sm text-gray-400 mb-3">
              <button
                onClick={() => window.open(`/profile?company=${encodeURIComponent(job.company)}`, '_blank')}
                className="text-purple-400 hover:text-purple-300 hover:underline transition-colors cursor-pointer"
              >
                {job.company}
              </button>
              <div className="flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                <span>{job.location}</span>
              </div>
              <span>{job.contractType}</span>
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                <span>{job.postedAt}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        <p className="text-white text-base mb-4 leading-relaxed">{job.description}</p>

        {/* Skills Tags - Pílulas roxas escuras */}
        <div className="flex flex-wrap gap-2 mb-4">
          {job.skills.map((skill) => (
            <Badge 
              key={skill} 
              className="bg-[#5C2D91] text-white border-0 rounded-full px-3 py-1 text-sm font-normal"
            >
              {skill}
            </Badge>
          ))}
        </div>

        {/* Salary and Details Row */}
        <div className="flex items-center gap-4 text-white mb-6">
          <div className="flex items-center gap-1">
            <span className="font-medium">{job.salaryRange.replace(/\$/g, 'R$')}</span>
          </div>
          <div className="flex items-center gap-1">
            <User className="w-4 h-4" />
            <span>{job.experience}</span>
          </div>
          <div className="flex items-center gap-1">
            <Building className="w-4 h-4" />
            <span>{job.modality}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button 
            onClick={() => onApply(job.id)}
            className="bg-[#8A2BE2] hover:bg-[#7A1BD2] text-white font-semibold rounded-lg px-6 py-2 flex-1"
          >
            Candidatar-se
          </Button>
          <Button 
            variant="outline" 
            onClick={() => onSave(job.id)}
            className="border-white text-white hover:bg-white/10 rounded-lg px-6 py-2 flex items-center gap-2"
          >
            <Heart className="w-4 h-4" />
            Salvar vaga
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
