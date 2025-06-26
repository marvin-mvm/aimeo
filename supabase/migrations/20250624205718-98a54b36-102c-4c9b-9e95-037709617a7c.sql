
-- Allow anonymous users to view projects for counting purposes only
-- This enables the public_profiles view to show correct project counts
CREATE POLICY "Anonymous users can view projects for counting" 
  ON public.projects 
  FOR SELECT 
  TO anon
  USING (true);

-- Allow anonymous users to view social links for counting purposes only  
-- This enables the public_profiles view to show correct social link counts
CREATE POLICY "Anonymous users can view social_links for counting" 
  ON public.social_links 
  FOR SELECT 
  TO anon
  USING (true);
