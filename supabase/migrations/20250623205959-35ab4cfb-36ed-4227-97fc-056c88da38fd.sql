
-- Remove the restrictive RLS policies that only allow users to see their own content
DROP POLICY IF EXISTS "Users can view their own projects" ON public.projects;
DROP POLICY IF EXISTS "Users can view their own social_links" ON public.social_links;

-- Verify that the policies allowing all authenticated users to view content remain
-- These should already exist from the previous migration:
-- "Authenticated users can view all projects" ON public.projects
-- "Authenticated users can view all social_links" ON public.social_links
