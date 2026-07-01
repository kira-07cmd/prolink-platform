-- Create applications table for job applications
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  applicant_id uuid not null references public.profiles(id) on delete cascade,
  
  -- Application details
  cover_letter text,
  resume_url text,
  portfolio_url text,
  
  -- Status tracking
  status text not null default 'pending' check (status in ('pending', 'reviewing', 'interview', 'accepted', 'rejected')),
  
  -- Metadata
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  -- Prevent duplicate applications
  unique(job_id, applicant_id)
);

-- Enable RLS
alter table public.applications enable row level security;

-- RLS Policies
create policy "applications_select_own_or_company"
  on public.applications for select
  using (
    auth.uid() = applicant_id or 
    auth.uid() in (
      select company_id from public.jobs where id = job_id
    )
  );

create policy "applications_insert_own"
  on public.applications for insert
  with check (
    auth.uid() = applicant_id and
    exists (
      select 1 from public.profiles 
      where id = auth.uid() and account_type = 'personal'
    )
  );

create policy "applications_update_own_or_company"
  on public.applications for update
  using (
    auth.uid() = applicant_id or 
    auth.uid() in (
      select company_id from public.jobs where id = job_id
    )
  );

-- Create indexes
create index applications_job_id_idx on public.applications(job_id);
create index applications_applicant_id_idx on public.applications(applicant_id);
create index applications_status_idx on public.applications(status);
create index applications_created_at_idx on public.applications(created_at desc);
