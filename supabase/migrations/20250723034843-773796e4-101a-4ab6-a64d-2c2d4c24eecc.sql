-- Add FAQ column to profiles table
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS faq TEXT;

-- Add comment to the column
COMMENT ON COLUMN public.profiles.faq IS 'FAQ content for the profile';