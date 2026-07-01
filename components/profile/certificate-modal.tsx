"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Certificate, CreateCertificateData } from "@/hooks/use-certificates"

interface CertificateModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  certificate?: Certificate | null
  onSave: (data: CreateCertificateData) => Promise<void>
  onUpdate?: (id: string, data: Partial<CreateCertificateData>) => Promise<void>
}

export function CertificateModal({ 
  open, 
  onOpenChange, 
  certificate, 
  onSave, 
  onUpdate 
}: CertificateModalProps) {
  const [formData, setFormData] = useState<CreateCertificateData>({
    name: "",
    issuing_organization: "",
    issue_date: "",
    expiry_date: "",
    credential_id: "",
    credential_url: ""
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (certificate) {
      setFormData({
        name: certificate.name,
        issuing_organization: certificate.issuing_organization,
        issue_date: certificate.issue_date,
        expiry_date: certificate.expiry_date || "",
        credential_id: certificate.credential_id || "",
        credential_url: certificate.credential_url || ""
      })
    } else {
      setFormData({
        name: "",
        issuing_organization: "",
        issue_date: "",
        expiry_date: "",
        credential_id: "",
        credential_url: ""
      })
    }
  }, [certificate, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name.trim() || !formData.issuing_organization.trim() || !formData.issue_date) {
      return
    }

    setLoading(true)
    
    try {
      if (certificate && onUpdate) {
        await onUpdate(certificate.id, formData)
      } else {
        await onSave(formData)
      }
      onOpenChange(false)
    } catch (error) {
      console.error('Erro ao salvar certificado:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: keyof CreateCertificateData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-gray-900 border-gray-800">
        <DialogHeader>
          <DialogTitle className="text-white">
            {certificate ? 'Editar Certificado' : 'Adicionar Certificado'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Nome do Certificado */}
            <div>
              <Label htmlFor="name" className="text-white">Nome do Certificado *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Ex: AWS Certified Solutions Architect"
                className="bg-gray-800 border-gray-700 text-white"
                required
              />
            </div>

            {/* Organização Emissora */}
            <div>
              <Label htmlFor="issuing_organization" className="text-white">Organização Emissora *</Label>
              <Input
                id="issuing_organization"
                value={formData.issuing_organization}
                onChange={(e) => handleInputChange('issuing_organization', e.target.value)}
                placeholder="Ex: Amazon Web Services"
                className="bg-gray-800 border-gray-700 text-white"
                required
              />
            </div>

            {/* Data de Emissão */}
            <div>
              <Label htmlFor="issue_date" className="text-white">Data de Emissão *</Label>
              <Input
                id="issue_date"
                type="date"
                value={formData.issue_date}
                onChange={(e) => handleInputChange('issue_date', e.target.value)}
                className="bg-gray-800 border-gray-700 text-white"
                required
              />
            </div>

            {/* Data de Expiração */}
            <div>
              <Label htmlFor="expiry_date" className="text-white">Data de Expiração</Label>
              <Input
                id="expiry_date"
                type="date"
                value={formData.expiry_date}
                onChange={(e) => handleInputChange('expiry_date', e.target.value)}
                className="bg-gray-800 border-gray-700 text-white"
              />
            </div>

            {/* ID da Credencial */}
            <div>
              <Label htmlFor="credential_id" className="text-white">ID da Credencial</Label>
              <Input
                id="credential_id"
                value={formData.credential_id}
                onChange={(e) => handleInputChange('credential_id', e.target.value)}
                placeholder="Ex: AWS-123456789"
                className="bg-gray-800 border-gray-700 text-white"
              />
            </div>

            {/* URL da Credencial */}
            <div>
              <Label htmlFor="credential_url" className="text-white">URL da Credencial</Label>
              <Input
                id="credential_url"
                type="url"
                value={formData.credential_url}
                onChange={(e) => handleInputChange('credential_url', e.target.value)}
                placeholder="https://..."
                className="bg-gray-800 border-gray-700 text-white"
              />
            </div>
          </div>

          {/* Botões */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 border-gray-600 text-gray-300"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
            >
              {loading ? "Salvando..." : (certificate ? "Atualizar" : "Adicionar")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
