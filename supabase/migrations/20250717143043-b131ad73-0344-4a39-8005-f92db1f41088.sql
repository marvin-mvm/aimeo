
-- Create a separate services table
CREATE TABLE public.services (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2),
  currency TEXT DEFAULT 'USD',
  image_url TEXT,
  external_link TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT fk_services_profile FOREIGN KEY (profile_id) REFERENCES public.profiles(id) ON DELETE CASCADE
);

-- Enable Row Level Security
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

-- Create policies for services table
CREATE POLICY "Users can view their own services" 
  ON public.services 
  FOR SELECT 
  USING (profile_id IN (
    SELECT profiles.id 
    FROM profiles 
    WHERE profiles.user_id = auth.uid()
  ));

CREATE POLICY "Users can create their own services" 
  ON public.services 
  FOR INSERT 
  WITH CHECK (profile_id IN (
    SELECT profiles.id 
    FROM profiles 
    WHERE profiles.user_id = auth.uid()
  ));

CREATE POLICY "Users can update their own services" 
  ON public.services 
  FOR UPDATE 
  USING (profile_id IN (
    SELECT profiles.id 
    FROM profiles 
    WHERE profiles.user_id = auth.uid()
  ));

CREATE POLICY "Users can delete their own services" 
  ON public.services 
  FOR DELETE 
  USING (profile_id IN (
    SELECT profiles.id 
    FROM profiles 
    WHERE profiles.user_id = auth.uid()
  ));

-- Allow authenticated users to view all services (for marketplace/discovery)
CREATE POLICY "Authenticated users can view all active services" 
  ON public.services 
  FOR SELECT 
  USING (is_active = true);

-- Update the calculate_profile_points function to include services
CREATE OR REPLACE FUNCTION public.calculate_profile_points()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
BEGIN
  UPDATE public.profiles 
  SET points = (
    COALESCE((SELECT COUNT(*) * 10 FROM public.links WHERE profile_id = NEW.profile_id), 0) +
    COALESCE((SELECT COUNT(*) * 15 FROM public.projects WHERE profile_id = NEW.profile_id), 0) +
    COALESCE((SELECT COUNT(*) * 20 FROM public.products WHERE profile_id = NEW.profile_id AND is_active = true), 0) +
    COALESCE((SELECT COUNT(*) * 20 FROM public.services WHERE profile_id = NEW.profile_id AND is_active = true), 0)
  )
  WHERE id = NEW.profile_id;
  RETURN NEW;
END;
$function$;

-- Create trigger to update points when services change
CREATE TRIGGER update_profile_points_on_services_change
  AFTER INSERT OR UPDATE OR DELETE ON public.services
  FOR EACH ROW EXECUTE FUNCTION public.calculate_profile_points();

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_services_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;

CREATE TRIGGER update_services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW EXECUTE FUNCTION public.update_services_updated_at();
