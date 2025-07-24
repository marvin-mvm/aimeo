-- Phase 3: Credit System Enhancement - Improved dual credit reset functionality

-- Create enhanced function to handle subscription status checks and tier downgrades
CREATE OR REPLACE FUNCTION public.check_subscription_status()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
BEGIN
  -- Check for expired subscriptions and downgrade to free tier
  UPDATE public.user_credits 
  SET 
    tier = 'free',
    subscription_status = 'expired',
    updated_at = now()
  WHERE subscription_status = 'active' 
    AND additional_credits_reset_date < CURRENT_DATE - INTERVAL '7 days'; -- Grace period
    
  -- Log subscription status changes
  INSERT INTO public.credit_transactions (user_id, credits_used, action_type, action_metadata)
  SELECT 
    user_id, 
    0, 
    'subscription_expired',
    jsonb_build_object('previous_tier', tier, 'new_tier', 'free')
  FROM public.user_credits 
  WHERE subscription_status = 'expired' 
    AND tier != 'free';
    
END;
$$;

-- Create function to get detailed credit breakdown for user
CREATE OR REPLACE FUNCTION public.get_user_credit_breakdown(p_user_id uuid)
RETURNS TABLE (
  base_credits_remaining integer,
  base_credits_total integer,
  base_credits_reset_date date,
  additional_credits_remaining integer,
  additional_credits_total integer,
  additional_credits_reset_date date,
  total_available_credits integer,
  tier text,
  subscription_status text,
  days_until_base_reset integer,
  days_until_additional_reset integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    uc.base_credits_remaining,
    uc.base_credits_total,
    uc.base_credits_reset_date,
    uc.additional_credits_remaining,
    uc.additional_credits_total,
    uc.additional_credits_reset_date,
    (uc.base_credits_remaining + uc.additional_credits_remaining) as total_available_credits,
    uc.tier,
    COALESCE(uc.subscription_status, 'inactive') as subscription_status,
    (uc.base_credits_reset_date - CURRENT_DATE) as days_until_base_reset,
    CASE 
      WHEN uc.additional_credits_reset_date IS NOT NULL 
      THEN (uc.additional_credits_reset_date - CURRENT_DATE)
      ELSE NULL 
    END as days_until_additional_reset
  FROM public.user_credits uc
  WHERE uc.user_id = p_user_id;
END;
$$;

-- Update the upgrade_to_starter_tier function to be more robust
CREATE OR REPLACE FUNCTION public.upgrade_to_starter_tier(p_user_id uuid, p_paypal_subscription_id text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  user_exists boolean;
BEGIN
  -- Check if user exists
  SELECT EXISTS(SELECT 1 FROM public.user_credits WHERE user_id = p_user_id) INTO user_exists;
  
  IF NOT user_exists THEN
    -- Create user credits record if it doesn't exist
    INSERT INTO public.user_credits (
      user_id, 
      tier, 
      subscription_status,
      subscription_start_date,
      last_payment_date,
      paypal_subscription_id,
      base_credits_remaining,
      base_credits_total,
      base_credits_reset_date,
      additional_credits_total,
      additional_credits_remaining,
      additional_credits_reset_date,
      credits_remaining,
      total_credits,
      credits_reset_date
    ) VALUES (
      p_user_id,
      'starter',
      'active',
      now(),
      now(),
      p_paypal_subscription_id,
      10, -- Base credits remain the same
      10,
      CURRENT_DATE + INTERVAL '1 month',
      100, -- Starter tier gets 100 additional credits
      100,
      CURRENT_DATE + INTERVAL '1 month',
      110, -- Legacy compatibility: 10 + 100
      110,
      CURRENT_DATE + INTERVAL '1 month'
    );
  ELSE
    -- Update existing user
    UPDATE public.user_credits
    SET 
      tier = 'starter',
      subscription_status = 'active',
      subscription_start_date = now(),
      last_payment_date = now(),
      paypal_subscription_id = p_paypal_subscription_id,
      additional_credits_total = 100,
      additional_credits_remaining = 100,
      additional_credits_reset_date = CURRENT_DATE + INTERVAL '1 month',
      credits_remaining = base_credits_remaining + 100,
      total_credits = base_credits_total + 100,
      updated_at = now()
    WHERE user_id = p_user_id;
  END IF;
  
  -- Log the upgrade transaction
  INSERT INTO public.credit_transactions (user_id, credits_used, action_type, action_metadata)
  VALUES (p_user_id, 0, 'tier_upgrade', 
    jsonb_build_object(
      'new_tier', 'starter',
      'subscription_id', p_paypal_subscription_id,
      'additional_credits_granted', 100
    ));
  
  RETURN FOUND OR user_exists;
END;
$$;

-- Create function to upgrade to paid tier
CREATE OR REPLACE FUNCTION public.upgrade_to_paid_tier(p_user_id uuid, p_paypal_subscription_id text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  user_exists boolean;
BEGIN
  -- Check if user exists
  SELECT EXISTS(SELECT 1 FROM public.user_credits WHERE user_id = p_user_id) INTO user_exists;
  
  IF NOT user_exists THEN
    -- Create user credits record if it doesn't exist
    INSERT INTO public.user_credits (
      user_id, 
      tier, 
      subscription_status,
      subscription_start_date,
      last_payment_date,
      paypal_subscription_id,
      base_credits_remaining,
      base_credits_total,
      base_credits_reset_date,
      additional_credits_total,
      additional_credits_remaining,
      additional_credits_reset_date,
      credits_remaining,
      total_credits,
      credits_reset_date
    ) VALUES (
      p_user_id,
      'paid',
      'active',
      now(),
      now(),
      p_paypal_subscription_id,
      10, -- Base credits remain the same
      10,
      CURRENT_DATE + INTERVAL '1 month',
      500, -- Pro tier gets 500 additional credits
      500,
      CURRENT_DATE + INTERVAL '1 month',
      510, -- Legacy compatibility: 10 + 500
      510,
      CURRENT_DATE + INTERVAL '1 month'
    );
  ELSE
    -- Update existing user
    UPDATE public.user_credits
    SET 
      tier = 'paid',
      subscription_status = 'active',
      subscription_start_date = now(),
      last_payment_date = now(),
      paypal_subscription_id = p_paypal_subscription_id,
      additional_credits_total = 500,
      additional_credits_remaining = 500,
      additional_credits_reset_date = CURRENT_DATE + INTERVAL '1 month',
      credits_remaining = base_credits_remaining + 500,
      total_credits = base_credits_total + 500,
      updated_at = now()
    WHERE user_id = p_user_id;
  END IF;
  
  -- Log the upgrade transaction
  INSERT INTO public.credit_transactions (user_id, credits_used, action_type, action_metadata)
  VALUES (p_user_id, 0, 'tier_upgrade', 
    jsonb_build_object(
      'new_tier', 'paid',
      'subscription_id', p_paypal_subscription_id,
      'additional_credits_granted', 500
    ));
  
  RETURN FOUND OR user_exists;
END;
$$;