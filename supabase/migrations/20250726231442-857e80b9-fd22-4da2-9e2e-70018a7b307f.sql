-- Create chatbot settings table for profile owners
CREATE TABLE public.chatbot_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT true,
  rate_limit_per_hour INTEGER NOT NULL DEFAULT 20,
  credit_protection_enabled BOOLEAN NOT NULL DEFAULT true,
  credit_protection_threshold INTEGER NOT NULL DEFAULT 10,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(profile_id)
);

-- Create rate limiting table
CREATE TABLE public.chatbot_rate_limits (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ip_address INET NOT NULL,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  request_count INTEGER NOT NULL DEFAULT 1,
  window_start TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(ip_address, profile_id, window_start)
);

-- Create chatbot usage analytics table
CREATE TABLE public.chatbot_usage (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  ip_address INET,
  user_agent TEXT,
  message_length INTEGER,
  response_generated BOOLEAN NOT NULL DEFAULT true,
  rate_limited BOOLEAN NOT NULL DEFAULT false,
  credit_consumed BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.chatbot_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chatbot_rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chatbot_usage ENABLE ROW LEVEL SECURITY;

-- Policies for chatbot_settings (only profile owners can manage their settings)
CREATE POLICY "Profile owners can view their chatbot settings" 
ON public.chatbot_settings 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Profile owners can update their chatbot settings" 
ON public.chatbot_settings 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Profile owners can insert their chatbot settings" 
ON public.chatbot_settings 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Policies for rate limits (service role access for edge functions)
CREATE POLICY "Service role can manage rate limits" 
ON public.chatbot_rate_limits 
FOR ALL 
USING (true);

-- Policies for usage analytics (profile owners can view their analytics)
CREATE POLICY "Profile owners can view their chatbot usage" 
ON public.chatbot_usage 
FOR SELECT 
USING (
  profile_id IN (
    SELECT id FROM public.profiles WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Service role can insert usage analytics" 
ON public.chatbot_usage 
FOR INSERT 
WITH CHECK (true);

-- Create function to get or create chatbot settings
CREATE OR REPLACE FUNCTION public.get_or_create_chatbot_settings(profile_uuid UUID)
RETURNS TABLE (
  id UUID,
  profile_id UUID,
  user_id UUID,
  enabled BOOLEAN,
  rate_limit_per_hour INTEGER,
  credit_protection_enabled BOOLEAN,
  credit_protection_threshold INTEGER,
  created_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  profile_owner_id UUID;
  settings_record RECORD;
BEGIN
  -- Get the profile owner
  SELECT profiles.user_id INTO profile_owner_id
  FROM public.profiles 
  WHERE profiles.id = profile_uuid;
  
  IF profile_owner_id IS NULL THEN
    RAISE EXCEPTION 'Profile not found';
  END IF;
  
  -- Try to get existing settings
  SELECT * INTO settings_record
  FROM public.chatbot_settings cs
  WHERE cs.profile_id = profile_uuid;
  
  -- If no settings exist, create default ones
  IF settings_record IS NULL THEN
    INSERT INTO public.chatbot_settings (profile_id, user_id)
    VALUES (profile_uuid, profile_owner_id)
    RETURNING * INTO settings_record;
  END IF;
  
  -- Return the settings
  RETURN QUERY
  SELECT 
    settings_record.id,
    settings_record.profile_id,
    settings_record.user_id,
    settings_record.enabled,
    settings_record.rate_limit_per_hour,
    settings_record.credit_protection_enabled,
    settings_record.credit_protection_threshold,
    settings_record.created_at,
    settings_record.updated_at;
END;
$$;

-- Create function to check and update rate limits
CREATE OR REPLACE FUNCTION public.check_rate_limit(
  client_ip INET,
  profile_uuid UUID,
  rate_limit INTEGER DEFAULT 20
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  current_hour TIMESTAMP WITH TIME ZONE;
  current_count INTEGER;
BEGIN
  -- Calculate the start of the current hour
  current_hour := date_trunc('hour', now());
  
  -- Get current request count for this IP and profile in this hour
  SELECT COALESCE(request_count, 0) INTO current_count
  FROM public.chatbot_rate_limits
  WHERE ip_address = client_ip 
    AND profile_id = profile_uuid 
    AND window_start = current_hour;
  
  -- If we're at or over the limit, deny the request
  IF current_count >= rate_limit THEN
    RETURN FALSE;
  END IF;
  
  -- Otherwise, increment the counter
  INSERT INTO public.chatbot_rate_limits (ip_address, profile_id, request_count, window_start)
  VALUES (client_ip, profile_uuid, 1, current_hour)
  ON CONFLICT (ip_address, profile_id, window_start)
  DO UPDATE SET 
    request_count = chatbot_rate_limits.request_count + 1;
  
  RETURN TRUE;
END;
$$;

-- Create indexes for performance
CREATE INDEX idx_chatbot_rate_limits_ip_profile_window ON public.chatbot_rate_limits(ip_address, profile_id, window_start);
CREATE INDEX idx_chatbot_usage_profile_created ON public.chatbot_usage(profile_id, created_at);
CREATE INDEX idx_chatbot_settings_profile ON public.chatbot_settings(profile_id);