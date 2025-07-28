-- Add public read policy for social links so they can be displayed on public profile pages
CREATE POLICY "Anyone can view social links for public profiles" 
ON public.social_links 
FOR SELECT 
USING (true);