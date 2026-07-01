-- Create jobs table for job postings
create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.profiles(id) on delete cascade,
  company_name text not null,
  title text not null,
  description text not null,
  requirements text,
  benefits text,
  
  -- Job details
  contract_type text not null check (contract_type in ('CLT', 'PJ', 'Estágio', 'Freelance')),
  experience_level text not null check (experience_level in ('Júnior', 'Pleno', 'Sênior', 'Pleno/Sênior')),
  location text,
  modality text not null check (modality in ('Presencial', 'Remoto', 'Híbrido')),
  salary_min integer,
  salary_max integer,
  currency text default 'BRL',
  
  -- Tech stack
  skills text[],
  
  -- Status
  is_active boolean default true,
  applications_count integer default 0,
  
  -- Metadata
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  expires_at timestamp with time zone
);

-- Enable RLS
alter table public.jobs enable row level security;

-- RLS Policies
create policy "jobs_select_active"
  on public.jobs for select
  using (is_active = true and (expires_at is null or expires_at > timezone('utc'::text, now())));

create policy "jobs_insert_company"
  on public.jobs for insert
  with check (
    auth.uid() = company_id and 
    exists (
      select 1 from public.profiles 
      where id = auth.uid() and account_type = 'company'
    )
  );

create policy "jobs_update_company"
  on public.jobs for update
  using (auth.uid() = company_id);

create policy "jobs_delete_company"
  on public.jobs for delete
  using (auth.uid() = company_id);

-- Create indexes
create index jobs_company_id_idx on public.jobs(company_id);
create index jobs_is_active_idx on public.jobs(is_active);
create index jobs_contract_type_idx on public.jobs(contract_type);
create index jobs_experience_level_idx on public.jobs(experience_level);
create index jobs_created_at_idx on public.jobs(created_at desc);
create index jobs_skills_idx on public.jobs using gin(skills);
