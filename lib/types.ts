// Tipos TypeScript para as tabelas do banco de dados

export interface Profile {
  id: string
  email: string
  account_type: 'personal' | 'company'
  
  // Campos para contas pessoais
  full_name?: string
  bio?: string
  interests?: string[]
  location?: string
  phone?: string
  
  // Campos para contas empresariais
  company_name?: string
  cnpj?: string
  business_area?: string
  company_description?: string
  
  // Campos comuns
  avatar_url?: string
  banner_url?: string
  website_url?: string
  linkedin_url?: string
  github_url?: string
  
  // Metadados
  created_at: string
  updated_at: string
}

export interface Post {
  id: string
  author_id: string
  content: string
  image_url?: string
  post_type: 'post' | 'job_share' | 'achievement'
  is_job_post: boolean
  
  // Métricas de engajamento
  likes_count: number
  comments_count: number
  shares_count: number
  
  // Metadados
  created_at: string
  updated_at: string
  
  // Dados relacionados (para joins)
  author?: Profile
  is_liked?: boolean
}

export interface Connection {
  id: string
  follower_id: string
  following_id: string
  status: 'pending' | 'accepted' | 'blocked'
  created_at: string
  
  // Dados relacionados (para joins)
  follower?: Profile
  following?: Profile
}

export interface Like {
  id: string
  post_id: string
  user_id: string
  created_at: string
  
  // Dados relacionados (para joins)
  user?: Profile
}

export interface Comment {
  id: string
  post_id: string
  author_id: string
  content: string
  created_at: string
  updated_at: string
  
  // Dados relacionados (para joins)
  author?: Profile
}

export interface Job {
  id: string
  company_id: string
  title: string
  description: string
  requirements?: string[]
  benefits?: string[]
  
  // Detalhes da vaga
  job_type: 'full_time' | 'part_time' | 'contract' | 'internship' | 'freelance'
  experience_level: 'entry' | 'mid' | 'senior' | 'lead'
  location?: string
  modality?: 'Presencial' | 'Remoto' | 'Híbrido'
  contract_type?: 'CLT' | 'PJ' | 'Estágio' | 'Freelance'
  remote_allowed: boolean
  salary_min?: number
  salary_max?: number
  currency: string
  
  // Stack tecnológica
  technologies?: string[]
  skills?: string[]
  
  // Status
  status: 'active' | 'paused' | 'closed'
  is_active: boolean
  applications_count: number
  
  // Metadados
  created_at: string
  updated_at: string
  expires_at?: string
  deleted_at?: string
  
  // Dados relacionados (para joins)
  company?: Profile
}

export interface Application {
  id: string
  job_id: string
  applicant_id: string
  status: 'pending' | 'reviewed' | 'accepted' | 'rejected'
  cover_letter?: string
  created_at: string
  updated_at: string
  
  // Dados relacionados (para joins)
  job?: Job
  applicant?: Profile
}

export interface Conversation {
  id: string
  participant_1_id: string
  participant_2_id: string
  last_message_id?: string
  last_message_at?: string
  created_at: string
  updated_at: string
  
  // Dados relacionados (para joins)
  participant_1?: Profile
  participant_2?: Profile
  last_message?: Message
}

export interface Message {
  id: string
  conversation_id: string
  sender_id: string
  content: string
  message_type: 'text' | 'image' | 'file'
  file_url?: string
  is_read: boolean
  read_at?: string
  created_at: string
  
  // Dados relacionados (para joins)
  sender?: Profile
}

export interface Story {
  id: string
  author_id: string
  content: string
  image_url?: string
  created_at: string
  expires_at: string
  
  // Dados relacionados (para joins)
  author?: Profile
}

// Tipos para formulários e operações
export interface CreateConnectionData {
  following_id: string
}

export interface UpdateConnectionData {
  status: 'accepted' | 'blocked'
}

export interface CreatePostData {
  content: string
  image_url?: string
  post_type?: 'post' | 'job_share' | 'achievement'
  is_job_post?: boolean
}

export interface CreateCommentData {
  post_id: string
  content: string
}

export interface CreateJobData {
  title: string
  description: string
  requirements?: string[]
  benefits?: string[]
  job_type: 'full_time' | 'part_time' | 'contract' | 'internship' | 'freelance'
  experience_level: 'entry' | 'mid' | 'senior' | 'lead'
  location?: string
  modality?: 'Presencial' | 'Remoto' | 'Híbrido'
  remote_allowed?: boolean
  salary_min?: number
  salary_max?: number
  technologies?: string[]
  skills?: string[]
  expires_at?: string
}

export interface CreateApplicationData {
  job_id: string
  cover_letter?: string
}

export interface CreateMessageData {
  conversation_id: string
  content: string
  message_type?: 'text' | 'image' | 'file'
  file_url?: string
}

export interface CreateStoryData {
  content: string
  image_url?: string
}

// Tipos para respostas de API
export interface ApiResponse<T> {
  data: T | null
  error: string | null
}

export interface PaginatedResponse<T> {
  data: T[]
  count: number
  page: number
  pageSize: number
  hasMore: boolean
}
