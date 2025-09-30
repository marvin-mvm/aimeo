-- Create guest search limits table for IP-based tracking
CREATE TABLE public.guest_search_limits (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ip_address INET NOT NULL,
  search_count INTEGER NOT NULL DEFAULT 1,
  last_search_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  search_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(ip_address, search_date)
);

-- Enable RLS
ALTER TABLE public.guest_search_limits ENABLE ROW LEVEL SECURITY;

-- Create policy for service role to manage guest limits
CREATE POLICY "Service role can manage guest search limits" 
ON public.guest_search_limits 
FOR ALL 
USING (true);

-- Create index for efficient lookups
CREATE INDEX idx_guest_search_limits_ip_date ON public.guest_search_limits(ip_address, search_date);

-- Create function to check and increment guest search count
CREATE OR REPLACE FUNCTION public.check_guest_search_limit(p_ip_address INET)
RETURNS TABLE(allowed BOOLEAN, remaining_searches INTEGER, reset_time TIMESTAMP WITH TIME ZONE)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  current_count INTEGER := 0;
  last_search TIMESTAMP WITH TIME ZONE;
  rate_limit_seconds INTEGER := 10;
  daily_limit INTEGER := 5;
  today_date DATE := CURRENT_DATE;
BEGIN
  -- Get current search count and last search time for today
  SELECT search_count, last_search_at INTO current_count, last_search
  FROM public.guest_search_limits
  WHERE ip_address = p_ip_address 
    AND search_date = today_date;
  
  -- If no record exists, create one
  IF current_count IS NULL THEN
    INSERT INTO public.guest_search_limits (ip_address, search_count, last_search_at, search_date)
    VALUES (p_ip_address, 1, now(), today_date);
    
    RETURN QUERY SELECT true, (daily_limit - 1), (CURRENT_DATE + INTERVAL '1 day')::TIMESTAMP WITH TIME ZONE;
    RETURN;
  END IF;
  
  -- Check rate limiting (10 seconds between searches)
  IF last_search IS NOT NULL AND (now() - last_search) < (rate_limit_seconds || ' seconds')::INTERVAL THEN
    RETURN QUERY SELECT false, (daily_limit - current_count), (CURRENT_DATE + INTERVAL '1 day')::TIMESTAMP WITH TIME ZONE;
    RETURN;
  END IF;
  
  -- Check daily limit
  IF current_count >= daily_limit THEN
    RETURN QUERY SELECT false, 0, (CURRENT_DATE + INTERVAL '1 day')::TIMESTAMP WITH TIME ZONE;
    RETURN;
  END IF;
  
  -- Increment search count
  UPDATE public.guest_search_limits
  SET search_count = search_count + 1,
      last_search_at = now()
  WHERE ip_address = p_ip_address 
    AND search_date = today_date;
  
  RETURN QUERY SELECT true, (daily_limit - current_count - 1), (CURRENT_DATE + INTERVAL '1 day')::TIMESTAMP WITH TIME ZONE;
END;
$function$;

-- Create function to cleanup old guest search records (for daily maintenance)
CREATE OR REPLACE FUNCTION public.cleanup_guest_search_limits()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  deleted_count INTEGER;
BEGIN
  -- Delete records older than 2 days to maintain privacy
  DELETE FROM public.guest_search_limits
  WHERE search_date < (CURRENT_DATE - INTERVAL '2 days');
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$function$;