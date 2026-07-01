"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { FeedHeader } from "@/components/feed/feed-header"
import { JobsSearch } from "@/components/jobs/jobs-search"
import { JobsFilters, JobFilters } from "@/components/jobs/jobs-filters"
import { JobsList } from "@/components/jobs/jobs-list"
import { CreateJobModal } from "@/components/jobs/create-job-modal"
import { MyApplicationsModal } from "@/components/jobs/my-applications-modal"
import { Button } from "@/components/ui/button"
import { Profile } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { FileText } from "lucide-react"

// Removido: mocks de vagas. Agora a listagem usa dados reais do Supabase via JobsList.

export default function JobsPage() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [filters, setFilters] = useState<JobFilters>({
    jobTypes: [],
    experience: [],
    modality: [],
    salaryRange: []
  })
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const [showOnlyMyJobs, setShowOnlyMyJobs] = useState(false)
  const [myApplicationsModalOpen, setMyApplicationsModalOpen] = useState(false)
  // A filtragem local foi removida; a lista usa o hook de jobs internamente.
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    const getUser = async () => {
      const supabase = createClient()
      const { data: { user }, error } = await supabase.auth.getUser()
      
      if (error || !user) {
        router.push("/auth/login")
        return
      }

      setUser(user)

      // Get user profile
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single()

      if (!profile) {
        router.push("/auth/register")
        return
      }

      setProfile(profile)
      setLoading(false)
    }

    getUser()
  }, [router])

  // Filtros e busca podem ser integrados ao hook futuramente; por enquanto são decorativos.

  const handleApply = (jobId: string) => {
    toast({
      title: "Candidatura enviada",
      description: "Sua candidatura foi enviada com sucesso!"
    })
  }

  const handleSave = (jobId: string) => {
    toast({
      title: "Vaga salva",
      description: "A vaga foi salva nos seus favoritos!"
    })
  }

  const handleJobCreated = () => {
    // Disparar refresh da lista de vagas
    setRefreshTrigger(prev => prev + 1)
    
    // Mostrar mensagem de sucesso
    toast({
      title: "Vaga criada",
      description: "A nova vaga foi publicada com sucesso!"
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen relative overflow-hidden flex items-center justify-center" style={{
        background: 'linear-gradient(135deg, #000000 0%, #0a0a0a 25%, #1a0a1a 50%, #2a0a2a 75%, #000000 100%)'
      }}>
        <div className="text-white">Carregando...</div>
      </div>
    )
  }

  if (!user || !profile) {
    return null
  }

  return (
    <div className="min-h-screen relative overflow-hidden" style={{
      background: 'linear-gradient(135deg, #000000 0%, #0a0a0a 25%, #1a0a1a 50%, #2a0a2a 75%, #000000 100%)'
    }}>
      <FeedHeader profile={profile} />
      
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header with Search and Create Button */}
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Vagas de Emprego</h1>
              <p className="text-gray-400">Encontre oportunidades incríveis para sua carreira</p>
            </div>
            <div className="flex gap-3">
              {profile?.account_type === 'company' ? (
                <>
                  <CreateJobModal profile={profile} onJobCreated={handleJobCreated} />
                  <Button
                    onClick={() => setShowOnlyMyJobs(!showOnlyMyJobs)}
                    variant={showOnlyMyJobs ? "default" : "outline"}
                    className={showOnlyMyJobs 
                      ? "bg-purple-600 hover:bg-purple-700 text-white" 
                      : "border-purple-600 text-purple-400 hover:bg-purple-600/10"
                    }
                  >
                    {showOnlyMyJobs ? 'Ver Todas as Vagas' : 'Gerenciar minhas Vagas'}
                  </Button>
                  <Button
                    onClick={() => setMyApplicationsModalOpen(true)}
                    variant="outline"
                    className="border-purple-600 text-purple-400 hover:bg-purple-600/10 flex items-center gap-2"
                  >
                    <FileText className="w-4 h-4" />
                    Minhas Candidaturas
                  </Button>
                </>
              ) : (
                <Button
                  onClick={() => setMyApplicationsModalOpen(true)}
                  variant="outline"
                  className="border-purple-600 text-purple-400 hover:bg-purple-600/10 flex items-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  Minhas Candidaturas
                </Button>
              )}
            </div>
          </div>
          <JobsSearch onSearch={setSearchQuery} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <JobsFilters onFiltersChange={setFilters} />
          </div>

          {/* Jobs List */}
          <div className="lg:col-span-3">
            <JobsList 
              userId={user.id} 
              searchQuery={searchQuery} 
              filters={filters} 
              onRefresh={refreshTrigger}
              showOnlyMyJobs={showOnlyMyJobs}
              isCompany={profile?.account_type === 'company'}
            />
          </div>
        </div>
      </div>

      {/* Modal de Candidaturas */}
      <MyApplicationsModal
        open={myApplicationsModalOpen}
        onOpenChange={setMyApplicationsModalOpen}
        userId={user?.id}
      />
    </div>
  )
}
