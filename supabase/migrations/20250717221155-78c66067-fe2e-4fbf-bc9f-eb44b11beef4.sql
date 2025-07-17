-- Add slug column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN slug text UNIQUE;

-- Create index for better performance on slug lookups
CREATE INDEX idx_profiles_slug ON public.profiles(slug);

-- Create function to generate slug from name and surname
CREATE OR REPLACE FUNCTION generate_profile_slug(name_input text, surname_input text DEFAULT NULL)
RETURNS text AS $$
DECLARE
  base_slug text;
  final_slug text;
  counter integer := 0;
BEGIN
  -- Create base slug from name and surname
  base_slug := lower(trim(name_input));
  
  -- Add surname if provided
  IF surname_input IS NOT NULL AND trim(surname_input) != '' THEN
    base_slug := base_slug || '-' || lower(trim(surname_input));
  END IF;
  
  -- Replace spaces and special characters with hyphens
  base_slug := regexp_replace(base_slug, '[^a-z0-9]+', '-', 'g');
  
  -- Remove leading/trailing hyphens
  base_slug := trim(base_slug, '-');
  
  -- Ensure slug is not empty
  IF base_slug = '' THEN
    base_slug := 'user';
  END IF;
  
  final_slug := base_slug;
  
  -- Check for uniqueness and add counter if needed
  WHILE EXISTS (SELECT 1 FROM profiles WHERE slug = final_slug) LOOP
    counter := counter + 1;
    final_slug := base_slug || '-' || counter;
  END LOOP;
  
  RETURN final_slug;
END;
$$ LANGUAGE plpgsql;

-- Create trigger function to auto-generate slug on insert/update
CREATE OR REPLACE FUNCTION auto_generate_profile_slug()
RETURNS TRIGGER AS $$
BEGIN
  -- Only generate slug if it's not provided or if name/surname changed
  IF NEW.slug IS NULL OR (OLD.name != NEW.name OR COALESCE(OLD.surname, '') != COALESCE(NEW.surname, '')) THEN
    NEW.slug := generate_profile_slug(NEW.name, NEW.surname);
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-generate slugs
CREATE TRIGGER trigger_auto_generate_profile_slug
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION auto_generate_profile_slug();

-- Generate slugs for existing profiles
UPDATE public.profiles 
SET slug = generate_profile_slug(name, surname) 
WHERE slug IS NULL;