-- =====================================================
-- SCRIPT COMPLETO DE CONFIGURAÇÃO DO PROLINK SOCIAL (VERSÃO FINAL)
-- =====================================================
-- Execute este script no Supabase SQL Editor

-- =====================================================
-- 1. PERFIS (BASE - DEVE SER PRIMEIRO)
-- =====================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  account_type text not null check (account_type in ('personal', 'company')),
  
  -- Personal account fields
  full_name text,
  bio text,
  interests text[],
  location text,
  
  -- Company account fields
  company_name text,
  cnpj text,
  business_area text,
  company_description text,
  
  -- Common fields
  avatar_url text,
  banner_url text,
  website_url text,
  linkedin_url text,
  github_url text,
  
  -- Metadata
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (true);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id);

-- =====================================================
-- 2. POSTS
-- =====================================================

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  image_url text,
  post_type text not null default 'post' check (post_type in ('post', 'job_share', 'achievement')),
  
  -- Engagement metrics
  likes_count integer default 0,
  comments_count integer default 0,
  shares_count integer default 0,
  
  -- Metadata
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.posts enable row level security;

drop policy if exists "posts_select_all" on public.posts;
create policy "posts_select_all"
  on public.posts for select
  using (true);

drop policy if exists "posts_insert_own" on public.posts;
create policy "posts_insert_own"
  on public.posts for insert
  with check (auth.uid() = author_id);

drop policy if exists "posts_update_own" on public.posts;
create policy "posts_update_own"
  on public.posts for update
  using (auth.uid() = author_id);

drop policy if exists "posts_delete_own" on public.posts;
create policy "posts_delete_own"
  on public.posts for delete
  using (auth.uid() = author_id);

-- =====================================================
-- 3. STORIES
-- =====================================================

create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  content text,
  image_url text,
  expires_at timestamp with time zone not null,
  
  -- Metadata
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.stories enable row level security;

drop policy if exists "stories_select_active" on public.stories;
create policy "stories_select_active"
  on public.stories for select
  using (expires_at > now());

drop policy if exists "stories_insert_own" on public.stories;
create policy "stories_insert_own"
  on public.stories for insert
  with check (auth.uid() = author_id);

-- =====================================================
-- 4. JOBS (COM VERIFICAÇÃO DE COLUNAS)
-- =====================================================

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.profiles(id) on delete cascade,
  company_name text not null,
  title text not null,
  description text not null,
  location text not null,
  contract_type text not null check (contract_type in ('CLT', 'PJ', 'Estágio', 'Freelance')),
  experience_level text not null check (experience_level in ('Júnior', 'Pleno', 'Sênior', 'Pleno/Sênior')),
  modality text not null check (modality in ('Presencial', 'Remoto', 'Híbrido')),
  salary_min numeric,
  salary_max numeric,
  skills text[],
  requirements text[],
  benefits text[],
  is_active boolean default true,
  
  -- Metadata
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Adicionar coluna is_active se não existir
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name = 'jobs' 
                 AND column_name = 'is_active' 
                 AND table_schema = 'public') THEN
    ALTER TABLE public.jobs ADD COLUMN is_active boolean default true;
  END IF;
END $$;

alter table public.jobs enable row level security;

drop policy if exists "jobs_select_active" on public.jobs;
create policy "jobs_select_active"
  on public.jobs for select
  using (is_active = true);

drop policy if exists "jobs_insert_company" on public.jobs;
create policy "jobs_insert_company"
  on public.jobs for insert
  with check (
    auth.uid() = company_id and
    exists (
      select 1 from public.profiles 
      where id = auth.uid() and account_type = 'company'
    )
  );

drop policy if exists "jobs_update_company" on public.jobs;
create policy "jobs_update_company"
  on public.jobs for update
  using (auth.uid() = company_id);

-- =====================================================
-- 5. APPLICATIONS
-- =====================================================

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  applicant_id uuid not null references public.profiles(id) on delete cascade,
  cover_letter text,
  resume_url text,
  status text not null default 'pending' check (status in ('pending', 'reviewed', 'accepted', 'rejected')),
  
  -- Metadata
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.applications enable row level security;

drop policy if exists "applications_select_own" on public.applications;
create policy "applications_select_own"
  on public.applications for select
  using (auth.uid() = applicant_id or auth.uid() in (
    select company_id from public.jobs where id = job_id
  ));

drop policy if exists "applications_insert_own" on public.applications;
create policy "applications_insert_own"
  on public.applications for insert
  with check (auth.uid() = applicant_id);

drop policy if exists "applications_update_company" on public.applications;
create policy "applications_update_company"
  on public.applications for update
  using (auth.uid() in (
    select company_id from public.jobs where id = job_id
  ));

-- =====================================================
-- 6. CONNECTIONS
-- =====================================================

create table if not exists public.connections (
  id uuid primary key default gen_random_uuid(),
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'blocked')),
  
  -- Metadata
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  -- Prevent self-connection
  check (follower_id != following_id)
);

alter table public.connections enable row level security;

drop policy if exists "connections_select_own" on public.connections;
create policy "connections_select_own"
  on public.connections for select
  using (auth.uid() = follower_id or auth.uid() = following_id);

drop policy if exists "connections_insert_own" on public.connections;
create policy "connections_insert_own"
  on public.connections for insert
  with check (auth.uid() = follower_id);

drop policy if exists "connections_update_own" on public.connections;
create policy "connections_update_own"
  on public.connections for update
  using (auth.uid() = follower_id or auth.uid() = following_id);

-- =====================================================
-- 7. CONVERSATIONS (CHAT)
-- =====================================================

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  participant_1_id uuid not null references public.profiles(id) on delete cascade,
  participant_2_id uuid not null references public.profiles(id) on delete cascade,
  
  -- Last message info for quick access
  last_message_id uuid,
  last_message_at timestamp with time zone,
  
  -- Metadata
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  -- Prevent self-chat
  check (participant_1_id != participant_2_id)
);

alter table public.conversations enable row level security;

drop policy if exists "conversations_select_participant" on public.conversations;
create policy "conversations_select_participant"
  on public.conversations for select
  using (auth.uid() = participant_1_id or auth.uid() = participant_2_id);

drop policy if exists "conversations_insert_participant" on public.conversations;
create policy "conversations_insert_participant"
  on public.conversations for insert
  with check (auth.uid() = participant_1_id or auth.uid() = participant_2_id);

drop policy if exists "conversations_update_participant" on public.conversations;
create policy "conversations_update_participant"
  on public.conversations for update
  using (auth.uid() = participant_1_id or auth.uid() = participant_2_id);

-- =====================================================
-- 8. MESSAGES (CHAT)
-- =====================================================

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  
  -- Message content
  content text not null,
  message_type text not null default 'text' check (message_type in ('text', 'image', 'file')),
  file_url text,
  
  -- Message status
  is_read boolean default false,
  read_at timestamp with time zone,
  
  -- Metadata
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.messages enable row level security;

drop policy if exists "messages_select_conversation_participant" on public.messages;
create policy "messages_select_conversation_participant"
  on public.messages for select
  using (
    exists (
      select 1 from public.conversations 
      where id = conversation_id 
      and (participant_1_id = auth.uid() or participant_2_id = auth.uid())
    )
  );

drop policy if exists "messages_insert_conversation_participant" on public.messages;
create policy "messages_insert_conversation_participant"
  on public.messages for insert
  with check (
    auth.uid() = sender_id and
    exists (
      select 1 from public.conversations 
      where id = conversation_id 
      and (participant_1_id = auth.uid() or participant_2_id = auth.uid())
    )
  );

drop policy if exists "messages_update_conversation_participant" on public.messages;
create policy "messages_update_conversation_participant"
  on public.messages for update
  using (
    exists (
      select 1 from public.conversations 
      where id = conversation_id 
      and (participant_1_id = auth.uid() or participant_2_id = auth.uid())
    )
  );

-- =====================================================
-- 9. LIKES
-- =====================================================

create table if not exists public.likes (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  
  -- Metadata
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.likes enable row level security;

drop policy if exists "likes_select_all" on public.likes;
create policy "likes_select_all"
  on public.likes for select
  using (true);

drop policy if exists "likes_insert_own" on public.likes;
create policy "likes_insert_own"
  on public.likes for insert
  with check (auth.uid() = user_id);

drop policy if exists "likes_delete_own" on public.likes;
create policy "likes_delete_own"
  on public.likes for delete
  using (auth.uid() = user_id);

-- =====================================================
-- 10. COMMENTS
-- =====================================================

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  
  -- Metadata
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.comments enable row level security;

drop policy if exists "comments_select_all" on public.comments;
create policy "comments_select_all"
  on public.comments for select
  using (true);

drop policy if exists "comments_insert_own" on public.comments;
create policy "comments_insert_own"
  on public.comments for insert
  with check (auth.uid() = author_id);

drop policy if exists "comments_update_own" on public.comments;
create policy "comments_update_own"
  on public.comments for update
  using (auth.uid() = author_id);

drop policy if exists "comments_delete_own" on public.comments;
create policy "comments_delete_own"
  on public.comments for delete
  using (auth.uid() = author_id);

-- =====================================================
-- 11. EXPERIENCES
-- =====================================================

create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  position text not null,
  company_name text not null,
  start_date date not null,
  end_date date,
  is_current boolean default false,
  description text,
  location text,
  
  -- Metadata
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.experiences enable row level security;

drop policy if exists "experiences_select_all" on public.experiences;
create policy "experiences_select_all"
  on public.experiences for select
  using (true);

drop policy if exists "experiences_insert_own" on public.experiences;
create policy "experiences_insert_own"
  on public.experiences for insert
  with check (auth.uid() = user_id);

drop policy if exists "experiences_update_own" on public.experiences;
create policy "experiences_update_own"
  on public.experiences for update
  using (auth.uid() = user_id);

drop policy if exists "experiences_delete_own" on public.experiences;
create policy "experiences_delete_own"
  on public.experiences for delete
  using (auth.uid() = user_id);

-- =====================================================
-- 12. CERTIFICATES
-- =====================================================

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  issuer text not null,
  issue_date date not null,
  expiration_date date,
  credential_id text,
  credential_url text,
  
  -- Metadata
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.certificates enable row level security;

drop policy if exists "certificates_select_all" on public.certificates;
create policy "certificates_select_all"
  on public.certificates for select
  using (true);

drop policy if exists "certificates_insert_own" on public.certificates;
create policy "certificates_insert_own"
  on public.certificates for insert
  with check (auth.uid() = user_id);

drop policy if exists "certificates_update_own" on public.certificates;
create policy "certificates_update_own"
  on public.certificates for update
  using (auth.uid() = user_id);

drop policy if exists "certificates_delete_own" on public.certificates;
create policy "certificates_delete_own"
  on public.certificates for delete
  using (auth.uid() = user_id);

-- =====================================================
-- 13. ÍNDICES E CONSTRAINTS
-- =====================================================

-- Connections unique constraint
create unique index if not exists connections_unique_follow 
on public.connections(follower_id, following_id);

-- Conversations unique constraint (prevent duplicate conversations)
create unique index if not exists conversations_unique_participants 
on public.conversations(least(participant_1_id, participant_2_id), greatest(participant_1_id, participant_2_id));

-- Likes unique constraint
create unique index if not exists likes_unique_post_user 
on public.likes(post_id, user_id);

-- Applications unique constraint
create unique index if not exists applications_unique_job_applicant 
on public.applications(job_id, applicant_id);

-- =====================================================
-- 14. TRIGGERS
-- =====================================================

-- Função para atualizar contadores de posts
create or replace function update_post_counters()
returns trigger as $$
begin
  if TG_OP = 'INSERT' then
    if TG_TABLE_NAME = 'likes' then
      update public.posts set likes_count = likes_count + 1 where id = new.post_id;
    elsif TG_TABLE_NAME = 'comments' then
      update public.posts set comments_count = comments_count + 1 where id = new.post_id;
    end if;
    return new;
  elsif TG_OP = 'DELETE' then
    if TG_TABLE_NAME = 'likes' then
      update public.posts set likes_count = likes_count - 1 where id = old.post_id;
    elsif TG_TABLE_NAME = 'comments' then
      update public.posts set comments_count = comments_count - 1 where id = old.post_id;
    end if;
    return old;
  end if;
  return null;
end;
$$ language plpgsql;

-- Triggers para contadores
drop trigger if exists trigger_update_likes_count on public.likes;
create trigger trigger_update_likes_count
  after insert or delete on public.likes
  for each row execute function update_post_counters();

drop trigger if exists trigger_update_comments_count on public.comments;
create trigger trigger_update_comments_count
  after insert or delete on public.comments
  for each row execute function update_post_counters();

-- Função para atualizar last_message_at
create or replace function update_conversation_last_message()
returns trigger as $$
begin
  update public.conversations
  set 
    last_message_id = new.id,
    last_message_at = new.created_at,
    updated_at = timezone('utc'::text, now())
  where id = new.conversation_id;
  
  return new;
end;
$$ language plpgsql;

-- Trigger para atualizar conversa quando nova mensagem é inserida
drop trigger if exists trigger_update_conversation_last_message on public.messages;
create trigger trigger_update_conversation_last_message
  after insert on public.messages
  for each row
  execute function update_conversation_last_message();

-- =====================================================
-- 15. VERIFICAÇÃO FINAL
-- =====================================================

-- Verificar se todas as tabelas foram criadas
SELECT 
  'profiles' as table_name,
  count(*) as row_count 
FROM public.profiles
UNION ALL
SELECT 
  'posts' as table_name,
  count(*) as row_count 
FROM public.posts
UNION ALL
SELECT 
  'stories' as table_name,
  count(*) as row_count 
FROM public.stories
UNION ALL
SELECT 
  'jobs' as table_name,
  count(*) as row_count 
FROM public.jobs
UNION ALL
SELECT 
  'applications' as table_name,
  count(*) as row_count 
FROM public.applications
UNION ALL
SELECT 
  'connections' as table_name,
  count(*) as row_count 
FROM public.connections
UNION ALL
SELECT 
  'conversations' as table_name,
  count(*) as row_count 
FROM public.conversations
UNION ALL
SELECT 
  'messages' as table_name,
  count(*) as row_count 
FROM public.messages
UNION ALL
SELECT 
  'likes' as table_name,
  count(*) as row_count 
FROM public.likes
UNION ALL
SELECT 
  'comments' as table_name,
  count(*) as row_count 
FROM public.comments
UNION ALL
SELECT 
  'experiences' as table_name,
  count(*) as row_count 
FROM public.experiences
UNION ALL
SELECT 
  'certificates' as table_name,
  count(*) as row_count 
FROM public.certificates;
