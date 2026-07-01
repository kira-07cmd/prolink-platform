-- Create trigger function to auto-create profile on user signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, account_type, full_name)
  values (
    new.id,
    new.email,
    'personal', -- Default to personal, can be changed later
    coalesce(new.raw_user_meta_data ->> 'full_name', 'Usuário')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

-- Create trigger
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Function to update post engagement counts
create or replace function public.update_post_likes_count()
returns trigger
language plpgsql
as $$
begin
  if TG_OP = 'INSERT' then
    update public.posts 
    set likes_count = likes_count + 1 
    where id = NEW.post_id;
    return NEW;
  elsif TG_OP = 'DELETE' then
    update public.posts 
    set likes_count = likes_count - 1 
    where id = OLD.post_id;
    return OLD;
  end if;
  return null;
end;
$$;

-- Create triggers for likes count
drop trigger if exists update_post_likes_count_trigger on public.likes;
create trigger update_post_likes_count_trigger
  after insert or delete on public.likes
  for each row
  execute function public.update_post_likes_count();

-- Function to update post comments count
create or replace function public.update_post_comments_count()
returns trigger
language plpgsql
as $$
begin
  if TG_OP = 'INSERT' then
    update public.posts 
    set comments_count = comments_count + 1 
    where id = NEW.post_id;
    return NEW;
  elsif TG_OP = 'DELETE' then
    update public.posts 
    set comments_count = comments_count - 1 
    where id = OLD.post_id;
    return OLD;
  end if;
  return null;
end;
$$;

-- Create triggers for comments count
drop trigger if exists update_post_comments_count_trigger on public.comments;
create trigger update_post_comments_count_trigger
  after insert or delete on public.comments
  for each row
  execute function public.update_post_comments_count();

-- Function to update job applications count
create or replace function public.update_job_applications_count()
returns trigger
language plpgsql
as $$
begin
  if TG_OP = 'INSERT' then
    update public.jobs 
    set applications_count = applications_count + 1 
    where id = NEW.job_id;
    return NEW;
  elsif TG_OP = 'DELETE' then
    update public.jobs 
    set applications_count = applications_count - 1 
    where id = OLD.job_id;
    return OLD;
  end if;
  return null;
end;
$$;

-- Create triggers for applications count
drop trigger if exists update_job_applications_count_trigger on public.applications;
create trigger update_job_applications_count_trigger
  after insert or delete on public.applications
  for each row
  execute function public.update_job_applications_count();

-- Function to update conversation last message
create or replace function public.update_conversation_last_message()
returns trigger
language plpgsql
as $$
begin
  if TG_OP = 'INSERT' then
    update public.conversations 
    set 
      last_message_id = NEW.id,
      last_message_at = NEW.created_at,
      updated_at = NEW.created_at
    where id = NEW.conversation_id;
    return NEW;
  end if;
  return null;
end;
$$;

-- Create trigger for conversation updates
drop trigger if exists update_conversation_last_message_trigger on public.messages;
create trigger update_conversation_last_message_trigger
  after insert on public.messages
  for each row
  execute function public.update_conversation_last_message();
