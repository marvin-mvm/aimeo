-- Create social_links table for user social media links
CREATE TABLE public.social_links (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id UUID NOT NULL,
  platform TEXT NOT NULL,
  url TEXT NOT NULL,
  post_url TEXT,
  verification_status TEXT DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'code_generated', 'pending', 'verified', 'failed')),
  verification_code TEXT,
  verification_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;

-- Create policies for social links
CREATE POLICY "Users can view their own social links" 
ON public.social_links 
FOR SELECT 
USING (profile_id IN ( SELECT profiles.id
   FROM profiles
  WHERE (profiles.user_id = auth.uid())));

CREATE POLICY "Users can create their own social links" 
ON public.social_links 
FOR INSERT 
WITH CHECK (profile_id IN ( SELECT profiles.id
   FROM profiles
  WHERE (profiles.user_id = auth.uid())));

CREATE POLICY "Users can update their own social links" 
ON public.social_links 
FOR UPDATE 
USING (profile_id IN ( SELECT profiles.id
   FROM profiles
  WHERE (profiles.user_id = auth.uid())));

CREATE POLICY "Users can delete their own social links" 
ON public.social_links 
FOR DELETE 
USING (profile_id IN ( SELECT profiles.id
   FROM profiles
  WHERE (profiles.user_id = auth.uid())));

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_social_links_updated_at
BEFORE UPDATE ON public.social_links
FOR EACH ROW
EXECUTE FUNCTION public.update_links_updated_at();

-- Add foreign key constraint
ALTER TABLE public.social_links 
ADD CONSTRAINT social_links_profile_id_fkey 
FOREIGN KEY (profile_id) REFERENCES public.profiles(id) ON DELETE CASCADE;