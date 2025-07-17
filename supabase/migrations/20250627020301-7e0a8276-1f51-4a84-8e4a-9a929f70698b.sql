
-- Create a new simplified links table
CREATE TABLE public.links (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  title TEXT,
  description TEXT,
  scraped_content TEXT,
  content_analysis JSONB,
  scraped_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add RLS policies for the links table
ALTER TABLE public.links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own links" 
  ON public.links 
  FOR SELECT 
  USING (profile_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid()));

CREATE POLICY "Users can create their own links" 
  ON public.links 
  FOR INSERT 
  WITH CHECK (profile_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid()));

CREATE POLICY "Users can update their own links" 
  ON public.links 
  FOR UPDATE 
  USING (profile_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid()));

CREATE POLICY "Users can delete their own links" 
  ON public.links 
  FOR DELETE 
  USING (profile_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid()));

-- Drop the old social_links table (we'll simplify the data model)
DROP TABLE IF EXISTS public.verification_history CASCADE;
DROP TABLE IF EXISTS public.scraped_social_data CASCADE;
DROP TABLE IF EXISTS public.social_links CASCADE;

-- Update the points calculation in profiles table to be more dynamic
-- Add a trigger to automatically update points based on links and projects
CREATE OR REPLACE FUNCTION calculate_profile_points()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.profiles 
  SET points = (
    COALESCE((SELECT COUNT(*) * 10 FROM public.links WHERE profile_id = NEW.profile_id), 0) +
    COALESCE((SELECT COUNT(*) * 15 FROM public.projects WHERE profile_id = NEW.profile_id), 0)
  )
  WHERE id = NEW.profile_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic points calculation
CREATE TRIGGER update_points_on_link_change
  AFTER INSERT OR UPDATE OR DELETE ON public.links
  FOR EACH ROW EXECUTE FUNCTION calculate_profile_points();

CREATE TRIGGER update_points_on_project_change
  AFTER INSERT OR UPDATE OR DELETE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION calculate_profile_points();
