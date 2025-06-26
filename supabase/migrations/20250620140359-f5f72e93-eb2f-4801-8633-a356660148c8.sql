
-- Add ai_summary column to the profiles table
ALTER TABLE public.profiles 
ADD COLUMN ai_summary TEXT;

-- Create index for better performance when querying profiles with summaries
CREATE INDEX idx_profiles_ai_summary ON public.profiles(ai_summary);
