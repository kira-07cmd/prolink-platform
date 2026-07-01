-- Create certificates table for user certifications
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  issuing_organization text not null,
  issue_date date not null,
  expiry_date date,
  credential_id text,
  credential_url text,
  
  -- Metadata
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.certificates enable row level security;

-- RLS Policies
create policy "certificates_select_own"
  on public.certificates for select
  using (auth.uid() = user_id);

create policy "certificates_insert_own"
  on public.certificates for insert
  with check (auth.uid() = user_id);

create policy "certificates_update_own"
  on public.certificates for update
  using (auth.uid() = user_id);

create policy "certificates_delete_own"
  on public.certificates for delete
  using (auth.uid() = user_id);

-- Create indexes
create index certificates_user_id_idx on public.certificates(user_id);
create index certificates_issue_date_idx on public.certificates(issue_date desc);
