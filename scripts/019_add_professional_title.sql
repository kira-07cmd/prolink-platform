-- Add professional_title field to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS professional_title text;

-- Add comment to the column
COMMENT ON COLUMN public.profiles.professional_title IS 'Professional title or job position for personal accounts';
