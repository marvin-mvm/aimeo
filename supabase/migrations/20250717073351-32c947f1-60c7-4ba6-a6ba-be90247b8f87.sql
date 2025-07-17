-- Create table for storing AI-generated markdown summaries
CREATE TABLE public.profile_markdown (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id UUID NOT NULL,
  markdown_content TEXT NOT NULL,
  character_count INTEGER NOT NULL DEFAULT 0,
  sources_analyzed INTEGER NOT NULL DEFAULT 0,
  generated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT fk_profile_markdown_profile FOREIGN KEY (profile_id) REFERENCES public.profiles(id) ON DELETE CASCADE
);

-- Enable RLS
ALTER TABLE public.profile_markdown ENABLE ROW LEVEL SECURITY;

-- Create policies for user access
CREATE POLICY "Users can view their own markdown" 
ON public.profile_markdown 
FOR SELECT 
USING (profile_id IN (
  SELECT profiles.id
  FROM profiles
  WHERE profiles.user_id = auth.uid()
));

CREATE POLICY "Users can create their own markdown" 
ON public.profile_markdown 
FOR INSERT 
WITH CHECK (profile_id IN (
  SELECT profiles.id
  FROM profiles
  WHERE profiles.user_id = auth.uid()
));

CREATE POLICY "Users can update their own markdown" 
ON public.profile_markdown 
FOR UPDATE 
USING (profile_id IN (
  SELECT profiles.id
  FROM profiles
  WHERE profiles.user_id = auth.uid()
));

CREATE POLICY "Users can delete their own markdown" 
ON public.profile_markdown 
FOR DELETE 
USING (profile_id IN (
  SELECT profiles.id
  FROM profiles
  WHERE profiles.user_id = auth.uid()
));

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_profile_markdown_updated_at
BEFORE UPDATE ON public.profile_markdown
FOR EACH ROW
EXECUTE FUNCTION public.update_links_updated_at();