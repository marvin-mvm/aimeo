-- Create the update_updated_at_column function first
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Create image generation tracking table
CREATE TABLE IF NOT EXISTS public.image_generation_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  credits_used INTEGER NOT NULL DEFAULT 0,
  reset_date DATE NOT NULL DEFAULT (CURRENT_DATE + INTERVAL '1 month'),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable RLS
ALTER TABLE public.image_generation_usage ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own image generation usage"
  ON public.image_generation_usage FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own image generation usage"
  ON public.image_generation_usage FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own image generation usage"
  ON public.image_generation_usage FOR UPDATE
  USING (auth.uid() = user_id);

-- Create function to reset image generation credits monthly
CREATE OR REPLACE FUNCTION public.reset_image_generation_credits()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  UPDATE public.image_generation_usage 
  SET 
    credits_used = 0,
    reset_date = CURRENT_DATE + INTERVAL '1 month',
    updated_at = now()
  WHERE reset_date <= CURRENT_DATE;
END;
$$;

-- Create function to get or create image generation usage
CREATE OR REPLACE FUNCTION public.get_or_create_image_usage(p_user_id UUID)
RETURNS TABLE(
  id UUID,
  credits_used INTEGER,
  reset_date DATE
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  usage_record RECORD;
BEGIN
  -- Try to get existing usage
  SELECT * INTO usage_record
  FROM public.image_generation_usage
  WHERE user_id = p_user_id;
  
  -- If no usage exists, create one
  IF NOT FOUND THEN
    INSERT INTO public.image_generation_usage (user_id, credits_used, reset_date)
    VALUES (p_user_id, 0, CURRENT_DATE + INTERVAL '1 month')
    RETURNING * INTO usage_record;
  END IF;
  
  -- Check if reset is needed
  IF usage_record.reset_date <= CURRENT_DATE THEN
    UPDATE public.image_generation_usage
    SET 
      credits_used = 0,
      reset_date = CURRENT_DATE + INTERVAL '1 month',
      updated_at = now()
    WHERE user_id = p_user_id
    RETURNING * INTO usage_record;
  END IF;
  
  -- Return the usage data
  RETURN QUERY
  SELECT 
    usage_record.id,
    usage_record.credits_used,
    usage_record.reset_date;
END;
$$;

-- Insert feature flags for image generation
INSERT INTO public.feature_flags (flag_key, flag_name, description, is_enabled) VALUES
  ('image_generation_enabled', 'Image Generation', 'Enable/disable image generation feature for all users', true),
  ('image_generation_unlimited_promo', 'Unlimited Image Generation Promo', 'Enable unlimited image generation for all users (promo mode)', false),
  ('image_generation_free_limit', 'Free Tier Image Limit', 'Monthly image generation limit for free users (0 = unlimited)', false),
  ('image_generation_starter_limit', 'Starter Tier Image Limit', 'Monthly image generation limit for starter users (0 = unlimited)', false)
ON CONFLICT (flag_key) DO NOTHING;

-- Create trigger for updated_at
CREATE TRIGGER update_image_generation_usage_updated_at
  BEFORE UPDATE ON public.image_generation_usage
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Add comments
COMMENT ON TABLE public.image_generation_usage IS 'Tracks image generation usage per user with monthly reset';
COMMENT ON FUNCTION public.get_or_create_image_usage IS 'Gets or creates image generation usage record for a user, handles monthly reset';