-- Update the handle_new_user function to use profile ID as initial slug
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, name, bio, points, slug)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'name', NEW.email),
    '',
    0,
    NEW.id::text  -- Use the user ID as the initial slug
  );
  RETURN NEW;
END;
$$;