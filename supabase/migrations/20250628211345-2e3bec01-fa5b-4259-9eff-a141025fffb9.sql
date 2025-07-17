
-- Allow authenticated users to view all professional links (not just their own)
-- This enables logged-in visitors to see other users' professional links
CREATE POLICY "Authenticated users can view all professional links" 
  ON public.links 
  FOR SELECT 
  TO authenticated
  USING (true);
