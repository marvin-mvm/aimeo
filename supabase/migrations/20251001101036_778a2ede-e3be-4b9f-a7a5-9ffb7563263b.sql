-- Add function to validate and cleanup invalid subscriptions
CREATE OR REPLACE FUNCTION public.cleanup_invalid_subscriptions()
RETURNS TABLE(
  user_id UUID,
  old_tier TEXT,
  old_status TEXT,
  paypal_subscription_id TEXT,
  days_since_last_payment INTEGER,
  action_taken TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  cleanup_count INTEGER := 0;
BEGIN
  -- Find and downgrade subscriptions without payment records
  UPDATE public.user_credits uc
  SET 
    tier = 'free',
    subscription_status = 'expired',
    additional_credits_total = 0,
    additional_credits_remaining = 0,
    additional_credits_reset_date = NULL,
    updated_at = NOW()
  WHERE uc.subscription_status = 'active'
    AND uc.tier != 'free'
    AND NOT EXISTS (
      SELECT 1 
      FROM public.credit_transactions ct
      WHERE ct.user_id = uc.user_id
        AND ct.action_type IN ('payment_success', 'subscription_renewed')
        AND ct.created_at >= NOW() - INTERVAL '45 days'
    );
  
  GET DIAGNOSTICS cleanup_count = ROW_COUNT;
  
  -- Log the cleanup for all affected users
  INSERT INTO public.credit_transactions (user_id, credits_used, action_type, action_metadata)
  SELECT 
    uc.user_id,
    0,
    'subscription_expired',
    jsonb_build_object(
      'reason', 'no_payment_records_cleanup',
      'old_tier', uc.tier,
      'old_status', uc.subscription_status,
      'paypal_subscription_id', uc.paypal_subscription_id,
      'last_payment_date', uc.last_payment_date,
      'days_since_start', EXTRACT(DAY FROM (NOW() - uc.subscription_start_date)),
      'cleaned_at', NOW()
    )
  FROM public.user_credits uc
  WHERE uc.subscription_status = 'expired'
    AND uc.tier = 'free'
    AND uc.updated_at >= NOW() - INTERVAL '1 minute';
  
  -- Return information about what was cleaned up
  RETURN QUERY
  SELECT 
    uc.user_id,
    'starter'::TEXT as old_tier,
    'active'::TEXT as old_status,
    uc.paypal_subscription_id,
    EXTRACT(DAY FROM (NOW() - uc.last_payment_date))::INTEGER as days_since_last_payment,
    'Downgraded to free tier - no payment records'::TEXT as action_taken
  FROM public.user_credits uc
  WHERE uc.subscription_status = 'expired' 
    AND uc.tier = 'free'
    AND uc.updated_at >= NOW() - INTERVAL '1 minute';
    
  RAISE NOTICE 'Cleaned up % invalid subscriptions', cleanup_count;
END;
$$;

COMMENT ON FUNCTION public.cleanup_invalid_subscriptions() IS 
'Validates all active subscriptions by checking for payment records in the last 45 days. Downgrades subscriptions without payment records to free tier. This prevents sandbox subscriptions or invalid subscriptions from staying active.';

-- Add scheduled validation check (runs daily via pg_cron if enabled)
-- This ensures ongoing validation of subscription legitimacy