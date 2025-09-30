-- Fix security vulnerability: Restrict access to chatbot_rate_limits table to service role only
-- This prevents public exposure of IP addresses and user activity patterns

-- Drop the current overly permissive policy that allows public access
DROP POLICY IF EXISTS "Service role can manage rate limits" ON public.chatbot_rate_limits;

-- Create a new secure policy that only allows service role access
-- This prevents unauthorized access to IP addresses and activity tracking data
CREATE POLICY "Only service role can access rate limits" 
ON public.chatbot_rate_limits 
FOR ALL 
USING (current_setting('role') = 'service_role');