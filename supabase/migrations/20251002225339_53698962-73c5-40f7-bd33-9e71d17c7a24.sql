-- Add is_public column to profiles table with default false (private)
ALTER TABLE public.profiles 
ADD COLUMN is_public boolean NOT NULL DEFAULT false;

-- Update existing profiles to be public if they have points > 0
UPDATE public.profiles 
SET is_public = true 
WHERE points > 0;

-- Update the RLS policy for controlled profile access to check is_public
DROP POLICY IF EXISTS "Controlled profile access" ON public.profiles;

CREATE POLICY "Controlled profile access" ON public.profiles
FOR SELECT USING (
  (current_setting('role'::text) = 'service_role'::text) OR 
  (auth.uid() = user_id) OR 
  (is_public = true AND current_setting('role'::text) = 'anon'::text)
);

-- Update chatbot settings visibility to respect profile privacy
DROP POLICY IF EXISTS "Anyone can view chatbot enabled status" ON public.chatbot_settings;

CREATE POLICY "Public can view chatbot settings for public profiles" ON public.chatbot_settings
FOR SELECT USING (
  (auth.uid() = user_id) OR
  (profile_id IN (SELECT id FROM public.profiles WHERE is_public = true))
);