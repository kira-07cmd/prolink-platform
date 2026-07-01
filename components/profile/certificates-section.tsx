"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Award, Calendar, ExternalLink, Edit, Trash2 } from "lucide-react"
import { useState } from "react"
import { useCertificates, Certificate } from "@/hooks/use-certificates"
import { CertificateModal } from "./certificate-modal"

interface CertificatesSectionProps {
  userId?: string
  isOwnProfile?: boolean
}

export function CertificatesSection({ userId, isOwnProfile = false }: CertificatesSectionProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editingCertificate, setEditingCertificate] = useState<Certificate | null>(null)
  
  const { 
    certificates, 
    loading, 
    addCertificate, 
    updateCertificate, 
    deleteCertificate 
  } = useCertificates(userId)

  const handleAddCertificate = () => {
    setEditingCertificate(null)
    setModalOpen(true)
  }

  const handleEditCertificate = (certificate: Certificate) => {
    setEditingCertificate(certificate)
    setModalOpen(true)
  }

  const handleSaveCertificate = async (data: any) => {
    await addCertificate(data)
  }

  const handleUpdateCertificate = async (id: string, data: any) => {
    await updateCertificate(id, data)
  }

  const handleDeleteCertificate = async (id: string) => {
    if (confirm('Tem certeza que deseja remover este certificado?')) {
      await deleteCertificate(id)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      month: 'short',
      year: 'numeric'
    })
  }

  const isExpired = (expiryDate?: string) => {
    if (!expiryDate) return false
    return new Date(expiryDate) < new Date()
  }

  const isExpiringSoon = (expiryDate?: string) => {
    if (!expiryDate) return false
    const expiry = new Date(expiryDate)
    const threeMonthsFromNow = new Date()
    threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3)
    return expiry <= threeMonthsFromNow && expiry > new Date()
  }

  return (
    <>
      <Card className="bg-gray-900 border-gray-800 mb-6">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-white text-lg">Certificados</CardTitle>
          {isOwnProfile && (
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-purple-400 hover:text-purple-300 text-sm p-0"
              onClick={handleAddCertificate}
            >
              + Adicionar
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-6">
          {loading ? (
            <div className="text-center py-8">
              <div className="text-gray-400">Carregando certificados...</div>
            </div>
          ) : certificates.length === 0 ? (
            <div className="text-center py-12">
              <Award className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">Nenhum certificado adicionado ainda</p>
              <p className="text-gray-500 text-sm mt-2">Adicione seus certificados para mostrar suas qualificações</p>
            </div>
          ) : (
            <div className="space-y-4">
              {certificates.map((certificate) => (
                <div key={certificate.id} className="border border-gray-800 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-white font-semibold text-lg">{certificate.name}</h3>
                        {certificate.expiry_date && (
                          <>
                            {isExpired(certificate.expiry_date) ? (
                              <Badge variant="destructive" className="text-xs">Expirado</Badge>
                            ) : isExpiringSoon(certificate.expiry_date) ? (
                              <Badge variant="secondary" className="text-xs bg-yellow-600">Expira em breve</Badge>
                            ) : (
                              <Badge variant="secondary" className="text-xs bg-green-600">Válido</Badge>
                            )}
                          </>
                        )}
                      </div>
                      
                      <p className="text-purple-400 font-medium">{certificate.issuing_organization}</p>
                      
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-400">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>Emitido em {formatDate(certificate.issue_date)}</span>
                        </div>
                        {certificate.expiry_date && (
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span>Expira em {formatDate(certificate.expiry_date)}</span>
                          </div>
                        )}
                      </div>
                      
                      {certificate.credential_id && (
                        <p className="text-gray-300 text-sm mt-2">
                          ID: {certificate.credential_id}
                        </p>
                      )}
                    </div>
                    
                    <div className="flex gap-2 ml-4">
                      {certificate.credential_url && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => window.open(certificate.credential_url, '_blank')}
                          className="text-gray-400 hover:text-purple-400 p-1"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      )}
                      {isOwnProfile && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditCertificate(certificate)}
                            className="text-gray-400 hover:text-purple-400 p-1"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteCertificate(certificate.id)}
                            className="text-gray-400 hover:text-red-400 p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <CertificateModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        certificate={editingCertificate}
        onSave={handleSaveCertificate}
        onUpdate={handleUpdateCertificate}
      />
    </>
  )
}
