-- Fix function search path issues by setting search_path explicitly
CREATE OR REPLACE FUNCTION public.get_or_create_chatbot_settings(profile_uuid uuid)
RETURNS TABLE (
  id uuid,
  profile_id uuid,
  user_id uuid,
  enabled boolean,
  rate_limit_per_hour integer,
  credit_protection_enabled boolean,
  credit_protection_threshold integer,
  created_at timestamp with time zone,
  updated_at timestamp with time zone
) 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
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

-- Fix function search path issues by setting search_path explicitly
CREATE OR REPLACE FUNCTION public.check_rate_limit(
  client_ip inet,
  profile_uuid uuid,
  rate_limit integer DEFAULT 20
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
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