-- Test script to check posts table structure and create a test post
-- Run this in Supabase SQL Editor to debug

-- 1. Check if is_job_post column exists
SELECT column_name, data_type, is_nullable, column_default 
FROM information_schema.columns 
WHERE table_name = 'posts' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- 2. If is_job_post doesn't exist, add it
ALTER TABLE public.posts 
ADD COLUMN IF NOT EXISTS is_job_post boolean DEFAULT false;

-- 3. Create a test post (replace 'your-user-id' with actual user ID)
-- INSERT INTO public.posts (author_id, content, post_type, is_job_post)
-- VALUES ('your-user-id', 'Test post', 'post', false);

-- 4. Check recent posts
SELECT id, author_id, content, post_type, is_job_post, created_at 
FROM public.posts 
ORDER BY created_at DESC 
LIMIT 5;
