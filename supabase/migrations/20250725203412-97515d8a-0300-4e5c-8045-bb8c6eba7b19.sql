-- Add menu_visibility column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN menu_visibility jsonb DEFAULT '{
  "products": true,
  "services": true,
  "offers": true,
  "asks": true,
  "projects": true,
  "socials": true
}'::jsonb;