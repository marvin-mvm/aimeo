-- Phase 1: Database Schema Updates for Starter Tier Integration

-- 1. Add new columns to user_credits table for subscription tracking and dual credit system
ALTER TABLE public.user_credits 
ADD COLUMN IF NOT EXISTS base_credits_remaining integer NOT NULL DEFAULT 10,
ADD COLUMN IF NOT EXISTS additional_credits_remaining integer NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS base_credits_total integer NOT NULL DEFAULT 10,
ADD COLUMN IF NOT EXISTS additional_credits_total integer NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS base_credits_reset_date date NOT NULL DEFAULT CURRENT_DATE + INTERVAL '1 month',
ADD COLUMN IF NOT EXISTS additional_credits_reset_date date,
ADD COLUMN IF NOT EXISTS subscription_status text DEFAULT 'inactive' CHECK (subscription_status IN ('inactive', 'active', 'cancelled', 'past_due', 'expired')),
ADD COLUMN IF NOT EXISTS subscription_start_date timestamp with time zone,
ADD COLUMN IF NOT EXISTS last_payment_date timestamp with time zone,
ADD COLUMN IF NOT EXISTS paypal_subscription_id text;

-- 2. Update tier constraint to include 'starter' tier
ALTER TABLE public.user_credits 
DROP CONSTRAINT IF EXISTS user_credits_tier_check;

ALTER TABLE public.user_credits 
ADD CONSTRAINT user_credits_tier_check 
CHECK (tier IN ('free', 'starter', 'paid'));

-- 3. Migrate existing data to new dual credit system
-- For existing users, move current credits to base_credits fields
UPDATE public.user_credits 
SET 
  base_credits_remaining = credits_remaining,
  base_credits_total = total_credits,
  base_credits_reset_date = credits_reset_date
WHERE base_credits_remaining = 10 AND additional_credits_remaining = 0;

-- 4. Update the credit reset function to handle dual credit system
CREATE OR REPLACE FUNCTION public.reset_monthly_credits()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
BEGIN
  -- Reset base credits (signup-based, monthly)
  UPDATE public.user_credits 
  SET 
    base_credits_remaining = base_credits_total,
    base_credits_reset_date = CURRENT_DATE + INTERVAL '1 month',
    updated_at = now()
  WHERE base_credits_reset_date <= CURRENT_DATE;
  
  -- Reset additional credits (payment-based, monthly for active subscriptions)
  UPDATE public.user_credits 
  SET 
    additional_credits_remaining = additional_credits_total,
    additional_credits_reset_date = CURRENT_DATE + INTERVAL '1 month',
    updated_at = now()
  WHERE additional_credits_reset_date <= CURRENT_DATE 
    AND subscription_status = 'active';
END;
$$;

-- 5. Update the consume_credits function to handle dual credit system
CREATE OR REPLACE FUNCTION public.consume_credits(
  p_user_id uuid,
  p_credits_to_consume integer,
  p_action_type text,
  p_action_metadata jsonb DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  current_base_credits integer;
  current_additional_credits integer;
  total_available_credits integer;
  credits_from_additional integer := 0;
  credits_from_base integer := 0;
BEGIN
  -- Get current credit balances
  SELECT 
    base_credits_remaining, 
    additional_credits_remaining,
    (base_credits_remaining + additional_credits_remaining)
  INTO 
    current_base_credits, 
    current_additional_credits,
    total_available_credits
  FROM public.user_credits
  WHERE user_id = p_user_id;
  
  -- Check if user has enough total credits
  IF total_available_credits IS NULL OR total_available_credits < p_credits_to_consume THEN
    RETURN FALSE;
  END IF;
  
  -- Determine how to consume credits (use additional credits first)
  IF current_additional_credits >= p_credits_to_consume THEN
    -- Use only additional credits
    credits_from_additional := p_credits_to_consume;
  ELSE
    -- Use all additional credits and some base credits
    credits_from_additional := current_additional_credits;
    credits_from_base := p_credits_to_consume - current_additional_credits;
  END IF;
  
  -- Update credit balances
  UPDATE public.user_credits
  SET 
    base_credits_remaining = base_credits_remaining - credits_from_base,
    additional_credits_remaining = additional_credits_remaining - credits_from_additional,
    credits_remaining = (base_credits_remaining - credits_from_base) + (additional_credits_remaining - credits_from_additional),
    updated_at = now()
  WHERE user_id = p_user_id;
  
  -- Record transaction with breakdown
  INSERT INTO public.credit_transactions (user_id, credits_used, action_type, action_metadata)
  VALUES (p_user_id, p_credits_to_consume, p_action_type, 
    jsonb_build_object(
      'credits_from_base', credits_from_base,
      'credits_from_additional', credits_from_additional,
      'original_metadata', p_action_metadata
    ));
  
  RETURN TRUE;
END;
$$;

-- 6. Create function to upgrade user to starter tier
CREATE OR REPLACE FUNCTION public.upgrade_to_starter_tier(
  p_user_id uuid,
  p_paypal_subscription_id text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
BEGIN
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
    updated_at = now()
  WHERE user_id = p_user_id;
  
  RETURN FOUND;
END;
$$;

-- 7. Create function to handle subscription status changes
CREATE OR REPLACE FUNCTION public.update_subscription_status(
  p_user_id uuid,
  p_status text,
  p_payment_date timestamp with time zone DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
BEGIN
  -- Update subscription status
  UPDATE public.user_credits
  SET 
    subscription_status = p_status,
    last_payment_date = COALESCE(p_payment_date, last_payment_date),
    updated_at = now(),
    -- Reset additional credits and date if payment received
    additional_credits_remaining = CASE 
      WHEN p_status = 'active' AND p_payment_date IS NOT NULL 
      THEN additional_credits_total 
      ELSE additional_credits_remaining 
    END,
    additional_credits_reset_date = CASE 
      WHEN p_status = 'active' AND p_payment_date IS NOT NULL 
      THEN (p_payment_date::date + INTERVAL '1 month')::date
      ELSE additional_credits_reset_date 
    END,
    -- Downgrade tier if subscription cancelled/expired
    tier = CASE 
      WHEN p_status IN ('cancelled', 'expired') THEN 'free'
      ELSE tier 
    END
  WHERE user_id = p_user_id;
  
  RETURN FOUND;
END;
$$;

-- 8. Update the initialize_user_credits function to use dual credit system
CREATE OR REPLACE FUNCTION public.initialize_user_credits()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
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
    10,  -- Legacy field for backward compatibility
    10,  -- Legacy field for backward compatibility
    CURRENT_DATE + INTERVAL '1 month',
    'free',
    10,  -- Base credits for all users
    10,
    CURRENT_DATE + INTERVAL '1 month',
    0,   -- No additional credits initially
    0
  );
  RETURN NEW;
END;
$$;

-- 9. Create indexes for better performance on new columns
CREATE INDEX IF NOT EXISTS idx_user_credits_subscription_status ON public.user_credits(subscription_status);
CREATE INDEX IF NOT EXISTS idx_user_credits_paypal_subscription_id ON public.user_credits(paypal_subscription_id);
CREATE INDEX IF NOT EXISTS idx_user_credits_tier ON public.user_credits(tier);

-- 10. Update credits_remaining to be computed from base + additional for existing queries
UPDATE public.user_credits 
SET credits_remaining = base_credits_remaining + additional_credits_remaining;