-- Add is_job_post column to posts table
alter table public.posts 
add column if not exists is_job_post boolean default false;

-- Create index for job posts
create index if not exists posts_is_job_post_idx on public.posts(is_job_post);

-- Update existing posts to have is_job_post = false
update public.posts 
set is_job_post = false 
where is_job_post is null;
