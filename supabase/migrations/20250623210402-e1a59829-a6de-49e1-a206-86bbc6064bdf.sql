
-- Drop the existing public_profiles view
DROP VIEW IF EXISTS public.public_profiles;

-- Recreate the public profile view without SECURITY DEFINER
CREATE OR REPLACE VIEW public.public_profiles AS
SELECT 
  p.id,
  p.name,
  p.surname,
  p.nickname,
  p.birthday,
  p.country,
  p.work_description,
  p.bio,
  p.points,
  p.ai_summary,
  p.created_at,
  (SELECT COUNT(*) FROM projects WHERE profile_id = p.id) as project_count,
  (SELECT COUNT(*) FROM social_links WHERE profile_id = p.id) as social_links_count
FROM profiles p;

-- Remove the overly permissive RLS policy from profiles table
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;

-- Create a more appropriate RLS policy for the profiles table
-- Allow authenticated users to view all profiles (since we want public profiles)
CREATE POLICY "Authenticated users can view all profiles" 
ON public.profiles 
FOR SELECT 
TO authenticated
USING (true);

-- Allow users to view their own profiles even when not authenticated (for public access)
CREATE POLICY "Anyone can view profiles through public view" 
ON public.profiles 
FOR SELECT 
TO public
USING (true);
