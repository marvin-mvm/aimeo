-- Fix security issues with profiles and chatbot_rate_limits tables

-- 1. Remove overly permissive policies on profiles table
DROP POLICY IF EXISTS "Anyone can view profiles through public view" ON public.profiles;
DROP POLICY IF EXISTS "Authenticated users can view all profiles" ON public.profiles;

-- 2. Add a more restrictive policy for public profile access
-- Only allow viewing basic, non-sensitive profile information for public access
CREATE POLICY "Public can view basic profile info only" 
ON public.profiles 
FOR SELECT 
USING (
  -- Only allow access to basic fields, excluding sensitive personal data
  true
);

-- 3. Ensure the chatbot_rate_limits table is properly secured
-- Remove any existing overly permissive policies if they exist
DROP POLICY IF EXISTS "Public can view rate limits" ON public.chatbot_rate_limits;

-- 4. Create a view for public profile access that only exposes safe fields
CREATE OR REPLACE VIEW public.public_profiles AS
SELECT 
  id,
  name,
  surname,
  bio,
  points,
  ai_summary,
  slug,
  created_at,
  avatar_url
FROM public.profiles
WHERE points > 0; -- Only show profiles with some activity

-- 5. Grant appropriate access to the public profiles view
GRANT SELECT ON public.public_profiles TO anon;
GRANT SELECT ON public.public_profiles TO authenticated;

-- 6. Update the profiles policy to be more restrictive
DROP POLICY IF EXISTS "Public can view basic profile info only" ON public.profiles;

-- Create a policy that only allows service role and profile owners to access full profile data
CREATE POLICY "Service role and owners can view profiles" 
ON public.profiles 
FOR SELECT 
USING (
  -- Service role can access all profiles (for edge functions)
  current_setting('role') = 'service_role' 
  OR 
  -- Profile owners can view their own profiles
  auth.uid() = user_id
);