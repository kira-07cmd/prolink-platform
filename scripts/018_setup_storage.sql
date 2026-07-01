-- Setup Supabase Storage for profile images
-- Execute this script in the Supabase SQL Editor

-- Create storage bucket for profile images
insert into storage.buckets (id, name, public)
values ('profile-images', 'profile-images', true);

-- Create storage policies for profile images bucket
create policy "Profile images are publicly accessible"
  on storage.objects for select
  using (bucket_id = 'profile-images');

create policy "Users can upload their own profile images"
  on storage.objects for insert
  with check (
    bucket_id = 'profile-images' 
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can update their own profile images"
  on storage.objects for update
  using (
    bucket_id = 'profile-images' 
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can delete their own profile images"
  on storage.objects for delete
  using (
    bucket_id = 'profile-images' 
    and auth.uid()::text = (storage.foldername(name))[1]
  );
