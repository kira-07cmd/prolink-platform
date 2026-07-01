"use client"

import { FileText, User, Briefcase, GraduationCap, Home } from "lucide-react"

interface ProfileNavigationProps {
  activeTab: string
  onTabChange: (tabId: string) => void
}

export function ProfileNavigation({ activeTab, onTabChange }: ProfileNavigationProps) {

  const tabs = [
    { 
      id: "feed", 
      label: "Feed", 
      icon: Home,
      category: "conteudo"
    },
    { 
      id: "posts", 
      label: "Posts", 
      icon: FileText,
      category: "conteudo"
    },
    { 
      id: "about", 
      label: "Sobre", 
      icon: User,
      category: "pessoal"
    },
    { 
      id: "experience", 
      label: "Experiência", 
      icon: Briefcase,
      category: "profissional"
    },
    { 
      id: "education", 
      label: "Formação", 
      icon: GraduationCap,
      category: "academico"
    }
  ]

  return (
    <div className="bg-gray-800 rounded-lg mb-6 overflow-hidden">
      <div className="flex flex-wrap">
        {tabs.map((tab, index) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          const isLast = index === tabs.length - 1
          
          return (
            <button
              key={tab.id}
              className={`flex items-center gap-2 px-3 sm:px-4 py-3 text-sm font-medium transition-all duration-200 flex-1 min-w-0 ${
                isActive
                  ? "bg-purple-600 text-white"
                  : "text-gray-400 hover:text-white hover:bg-gray-700"
              } ${isLast ? "rounded-r-lg" : ""}`}
              onClick={() => onTabChange(tab.id)}
              title={tab.label}
            >
              <Icon 
                size={16} 
                className={`flex-shrink-0 ${isActive ? "text-white" : "text-gray-400"}`} 
              />
              <span className="hidden sm:inline truncate">{tab.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

