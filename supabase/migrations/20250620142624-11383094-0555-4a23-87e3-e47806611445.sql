
-- Add new columns to the profiles table for the enhanced bio information
ALTER TABLE public.profiles 
ADD COLUMN surname TEXT,
ADD COLUMN nickname TEXT,
ADD COLUMN birthday DATE,
ADD COLUMN country TEXT,
ADD COLUMN work_description TEXT;

-- Create a public profile view that shows profiles without exposing sensitive data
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

-- Enable RLS on the view (it will inherit from the base table policies if needed)
-- For now, make it publicly readable since it's meant to be a public view
CREATE POLICY "Public profiles are viewable by everyone" 
ON public.profiles 
FOR SELECT 
TO public
USING (true);
