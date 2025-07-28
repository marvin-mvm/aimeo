-- Update initialize_user_credits function to use new credit amounts
CREATE OR REPLACE FUNCTION public.initialize_user_credits()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.user_credits (
    user_id, 
    credits_remaining, 
    total_credits, 
    credits_reset_date, 
    tier,
    base_credits_remaining,
    base_credits_total,
    base_credits_reset_date,
    additional_credits_remaining,
    additional_credits_total
  )
  VALUES (
    NEW.id,
    50,  -- Updated from 10 to 50 for free tier
    50,  -- Updated from 10 to 50 for free tier
    CURRENT_DATE + INTERVAL '1 month',
    'free',
    50,  -- Updated from 10 to 50 base credits for all users
    50,  -- Updated from 10 to 50
    CURRENT_DATE + INTERVAL '1 month',
    0,   -- No additional credits initially
    0
  );
  RETURN NEW;
END;
$$;

-- Update upgrade_to_starter_tier function for new credit amounts
CREATE OR REPLACE FUNCTION public.upgrade_to_starter_tier(p_user_id uuid, p_paypal_subscription_id text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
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
      50, -- Updated from 10 to 50 base credits
      50, -- Updated from 10 to 50
      CURRENT_DATE + INTERVAL '1 month',
      500, -- Updated from 100 to 500 additional credits for starter tier
      500, -- Updated from 100 to 500
      CURRENT_DATE + INTERVAL '1 month',
      550, -- Updated legacy compatibility: 50 + 500
      550, -- Updated legacy compatibility: 50 + 500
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
      additional_credits_total = 500, -- Updated from 100 to 500
      additional_credits_remaining = 500, -- Updated from 100 to 500
      additional_credits_reset_date = CURRENT_DATE + INTERVAL '1 month',
      base_credits_total = 50, -- Ensure base credits are updated to 50
      base_credits_remaining = CASE 
        WHEN base_credits_remaining < 50 THEN 50 
        ELSE base_credits_remaining 
      END,
      credits_remaining = (CASE 
        WHEN base_credits_remaining < 50 THEN 50 
        ELSE base_credits_remaining 
      END) + 500,
      total_credits = 50 + 500, -- Updated total: 550
      updated_at = now()
    WHERE user_id = p_user_id;
  END IF;
  
  -- Log the upgrade transaction
  INSERT INTO public.credit_transactions (user_id, credits_used, action_type, action_metadata)
  VALUES (p_user_id, 0, 'tier_upgrade', 
    jsonb_build_object(
      'new_tier', 'starter',
      'subscription_id', p_paypal_subscription_id,
      'additional_credits_granted', 500
    ));
  
  RETURN FOUND OR user_exists;
END;
$$;

-- Update existing free tier users to have 50 base credits instead of 10
UPDATE public.user_credits 
SET 
  base_credits_total = 50,
  base_credits_remaining = GREATEST(base_credits_remaining, 50),
  credits_remaining = GREATEST(base_credits_remaining, 50) + additional_credits_remaining,
  total_credits = 50 + additional_credits_total,
  updated_at = now()
WHERE tier = 'free' AND base_credits_total = 10;

-- Update existing starter tier users to have the new credit structure
UPDATE public.user_credits 
SET 
  base_credits_total = 50,
  base_credits_remaining = GREATEST(base_credits_remaining, 50),
  additional_credits_total = 500,
  additional_credits_remaining = CASE 
    WHEN additional_credits_total = 100 THEN 500
    ELSE additional_credits_remaining
  END,
  credits_remaining = GREATEST(base_credits_remaining, 50) + CASE 
    WHEN additional_credits_total = 100 THEN 500
    ELSE additional_credits_remaining
  END,
  total_credits = 50 + 500,
  updated_at = now()
WHERE tier = 'starter' AND (base_credits_total = 10 OR additional_credits_total = 100);