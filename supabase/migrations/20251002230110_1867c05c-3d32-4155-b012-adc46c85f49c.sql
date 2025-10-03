-- Remove points dependency from profile visibility
-- Update RLS policy to only check is_public, not points

DROP POLICY IF EXISTS "Controlled profile access" ON public.profiles;

CREATE POLICY "Controlled profile access" ON public.profiles
FOR SELECT USING (
  (current_setting('role'::text) = 'service_role'::text) OR 
  (auth.uid() = user_id) OR 
  (is_public = true)
);

-- Update handle_new_user function to set is_public = false by default
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
BEGIN
  INSERT INTO public.profiles (user_id, name, bio, points, slug, is_public)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'name', NEW.email),
    '',
    0,
    NEW.id::text,
    false  -- Always default to private
  );
  RETURN NEW;
END;
$function$;

-- Ensure all existing profiles without explicit is_public setting are set to private
-- (This is a safety measure for any profiles that might have been created between migrations)
UPDATE public.profiles 
SET is_public = false 
WHERE is_public IS NULL;