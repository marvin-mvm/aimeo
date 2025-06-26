
-- Remove the restrictive RLS policies that only allow users to see their own content
-- These policies are conflicting with the broader policies that allow all authenticated users to view content

-- Drop the restrictive policy on projects table if it exists
DROP POLICY IF EXISTS "Users can view their own projects" ON public.projects;

-- Drop the restrictive policy on social_links table if it exists  
DROP POLICY IF EXISTS "Users can view their own social_links" ON public.social_links;

-- Verify that the broader policies allowing all authenticated users to view content remain active
-- These policies should already exist from previous migrations:
-- "Authenticated users can view all projects" ON public.projects
-- "Authenticated users can view all social_links" ON public.social_links

-- Also ensure anonymous users can still view for counting purposes (needed for public_profiles view)
-- These policies should already exist:
-- "Anonymous users can view projects for counting" ON public.projects  
-- "Anonymous users can view social_links for counting" ON public.social_links
