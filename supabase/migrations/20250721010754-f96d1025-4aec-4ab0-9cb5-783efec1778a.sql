
-- Create the missing database trigger for auto-generating profile slugs
CREATE TRIGGER profile_slug_trigger
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION auto_generate_profile_slug();
