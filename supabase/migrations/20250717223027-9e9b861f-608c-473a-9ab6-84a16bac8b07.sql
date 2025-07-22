-- Add public read access policy for profile_markdown table
CREATE POLICY "Anyone can view profile markdown" 
ON public.profile_markdown 
FOR SELECT 
USING (true);