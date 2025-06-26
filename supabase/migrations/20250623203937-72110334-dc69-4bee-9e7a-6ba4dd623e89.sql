
-- Enable RLS on projects table if not already enabled
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all authenticated users to view projects
CREATE POLICY "Authenticated users can view all projects" 
  ON public.projects 
  FOR SELECT 
  TO authenticated
  USING (true);

-- Enable RLS on social_links table if not already enabled  
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all authenticated users to view social links
CREATE POLICY "Authenticated users can view all social_links" 
  ON public.social_links 
  FOR SELECT 
  TO authenticated
  USING (true);
