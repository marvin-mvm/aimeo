-- Create work_platform_links table for professional platform profiles
CREATE TABLE public.work_platform_links (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id UUID NOT NULL,
  platform TEXT NOT NULL,
  url TEXT NOT NULL,
  title TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.work_platform_links ENABLE ROW LEVEL SECURITY;

-- Create policies for user access
CREATE POLICY "Users can view their own work platform links" 
ON public.work_platform_links 
FOR SELECT 
USING (profile_id IN ( SELECT profiles.id
   FROM profiles
  WHERE (profiles.user_id = auth.uid())));

CREATE POLICY "Users can create their own work platform links" 
ON public.work_platform_links 
FOR INSERT 
WITH CHECK (profile_id IN ( SELECT profiles.id
   FROM profiles
  WHERE (profiles.user_id = auth.uid())));

CREATE POLICY "Users can update their own work platform links" 
ON public.work_platform_links 
FOR UPDATE 
USING (profile_id IN ( SELECT profiles.id
   FROM profiles
  WHERE (profiles.user_id = auth.uid())));

CREATE POLICY "Users can delete their own work platform links" 
ON public.work_platform_links 
FOR DELETE 
USING (profile_id IN ( SELECT profiles.id
   FROM profiles
  WHERE (profiles.user_id = auth.uid())));

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_work_platform_links_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_work_platform_links_updated_at
BEFORE UPDATE ON public.work_platform_links
FOR EACH ROW
EXECUTE FUNCTION public.update_work_platform_links_updated_at();