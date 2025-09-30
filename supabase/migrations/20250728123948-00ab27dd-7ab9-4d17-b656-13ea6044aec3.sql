-- Function to fix orphaned pending_payment statuses
-- This function checks for users with pending_payment status but active PayPal subscriptions
CREATE OR REPLACE FUNCTION public.fix_orphaned_pending_payments()
RETURNS TABLE(
  user_id uuid,
  old_status text,
  new_status text,
  action_taken text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  fixed_count integer := 0;
BEGIN
  -- Update users with pending_payment status to active if they have valid subscription data
  UPDATE public.user_credits
  SET 
    subscription_status = 'active',
    tier = 'starter',
    updated_at = now()
  WHERE subscription_status = 'pending_payment'
    AND paypal_subscription_id IS NOT NULL
    AND paypal_subscription_id != ''
    AND last_payment_date IS NOT NULL
    AND (
      -- If payment was more than 10 minutes ago, assume it's processed
      last_payment_date < now() - INTERVAL '10 minutes'
      OR
      -- If additional credits were already granted, assume payment processed
      additional_credits_total > 0
    );
  
  GET DIAGNOSTICS fixed_count = ROW_COUNT;
  
  -- Log the fix action
  INSERT INTO public.credit_transactions (user_id, credits_used, action_type, action_metadata)
  SELECT 
    uc.user_id, 
    0, 
    'orphaned_payment_fix',
    jsonb_build_object(
      'fixed_at', now(),
      'reason', 'automatic_orphaned_payment_cleanup',
      'paypal_subscription_id', uc.paypal_subscription_id
    )
  FROM public.user_credits uc
  WHERE uc.subscription_status = 'active' 
    AND uc.tier = 'starter'
    AND uc.updated_at >= now() - INTERVAL '1 minute'; -- Just fixed records
  
  -- Return information about what was fixed
  RETURN QUERY
  SELECT 
    uc.user_id,
    'pending_payment'::text as old_status,
    uc.subscription_status as new_status,
    format('Fixed orphaned payment for user %s', uc.user_id::text) as action_taken
  FROM public.user_credits uc
  WHERE uc.subscription_status = 'active' 
    AND uc.tier = 'starter'
    AND uc.updated_at >= now() - INTERVAL '1 minute';
    
  RAISE NOTICE 'Fixed % orphaned pending payments', fixed_count;
END;
$function$;