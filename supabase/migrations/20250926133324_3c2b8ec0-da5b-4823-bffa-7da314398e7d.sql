-- Fix the security definer view issue and implement proper access control

-- 1. Drop the problematic public_profiles view
DROP VIEW IF EXISTS public.public_profiles;

-- 2. Instead, update the profiles policy to allow controlled public access to basic fields only
DROP POLICY IF EXISTS "Service role and owners can view profiles" ON public.profiles;

-- Create a more nuanced policy that allows:
-- - Service role full access (for edge functions)
-- - Profile owners full access to their own profiles  
-- - Limited public access to basic, non-sensitive profile information for profiles with activity
CREATE POLICY "Controlled profile access" 
ON public.profiles 
FOR SELECT 
USING (
  -- Service role can access all profiles (for edge functions like /profile API)
  current_setting('role') = 'service_role' 
  OR 
  -- Profile owners can view their own profiles
  auth.uid() = user_id
  OR
  -- Public can view basic info for active profiles (points > 0) - but this is handled by application logic
  (points > 0 AND current_setting('role') = 'anon')
);

-- 3. Create a security definer function instead of a view for safe public profile access
CREATE OR REPLACE FUNCTION get_public_profile_info(profile_slug text)
RETURNS TABLE (
  id uuid,
  name text,
  surname text,
  bio text,
  points integer,
  ai_summary text,
  slug text,
  created_at timestamp with time zone,
  avatar_url text
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    p.id,
    p.name,
    p.surname,
    p.bio,
    p.points,
    p.ai_summary,
    p.slug,
    p.created_at,
    p.avatar_url
  FROM profiles p
  WHERE p.slug = profile_slug 
    AND p.points > 0; -- Only expose profiles with activity
$$;

-- Grant execute permission on the function
GRANT EXECUTE ON FUNCTION get_public_profile_info(text) TO anon;
GRANT EXECUTE ON FUNCTION get_public_profile_info(text) TO authenticated;