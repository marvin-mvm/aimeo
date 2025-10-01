
-- First, drop the existing constraints
ALTER TABLE public.credit_transactions 
DROP CONSTRAINT IF EXISTS credit_transactions_action_type_check;

ALTER TABLE public.credit_transactions 
DROP CONSTRAINT IF EXISTS credit_transactions_credits_used_check;

-- Add new constraints that include credit_restoration
ALTER TABLE public.credit_transactions
ADD CONSTRAINT credit_transactions_action_type_check 
CHECK (action_type = ANY (ARRAY[
  'ai_summary_generation'::text,
  'aimeo_markdown_generation'::text,
  'link_analysis'::text,
  'persona_generation'::text,
  'tier_upgrade'::text,
  'subscription_expired'::text,
  'ai_persona'::text,
  'ai_summary'::text,
  'search'::text,
  'credit_restoration'::text,
  'orphaned_payment_fix'::text,
  'auto_tier_correction'::text,
  'auto_tier_downgrade'::text,
  'tier_state_change'::text,
  'subscription_status_change'::text
]));

-- Update credits_used constraint to allow negative values for restorations and tier upgrades
ALTER TABLE public.credit_transactions
ADD CONSTRAINT credit_transactions_credits_used_check 
CHECK (
  (credits_used >= 0) OR 
  (action_type IN ('tier_upgrade', 'credit_restoration', 'orphaned_payment_fix', 'auto_tier_correction'))
);

-- Create the secure function to restore credits
CREATE OR REPLACE FUNCTION public.restore_user_credits(
  p_user_id UUID,
  p_base_credits_to_add INTEGER,
  p_additional_credits_to_add INTEGER,
  p_reason TEXT,
  p_metadata JSONB DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_old_base_credits INTEGER;
  v_old_additional_credits INTEGER;
  v_old_total_credits INTEGER;
BEGIN
  -- Get current credit levels
  SELECT 
    base_credits_remaining,
    additional_credits_remaining,
    credits_remaining
  INTO 
    v_old_base_credits,
    v_old_additional_credits,
    v_old_total_credits
  FROM public.user_credits
  WHERE user_id = p_user_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found: %', p_user_id;
  END IF;
  
  -- Update credits
  UPDATE public.user_credits
  SET 
    base_credits_remaining = base_credits_remaining + p_base_credits_to_add,
    additional_credits_remaining = additional_credits_remaining + p_additional_credits_to_add,
    credits_remaining = credits_remaining + p_base_credits_to_add + p_additional_credits_to_add,
    updated_at = NOW()
  WHERE user_id = p_user_id;
  
  -- Log the restoration with negative credits_used (indicating credits were added)
  INSERT INTO public.credit_transactions (user_id, credits_used, action_type, action_metadata)
  VALUES (
    p_user_id,
    -(p_base_credits_to_add + p_additional_credits_to_add),
    'credit_restoration',
    jsonb_build_object(
      'reason', p_reason,
      'base_credits_restored', p_base_credits_to_add,
      'additional_credits_restored', p_additional_credits_to_add,
      'total_credits_restored', p_base_credits_to_add + p_additional_credits_to_add,
      'old_base_credits', v_old_base_credits,
      'old_additional_credits', v_old_additional_credits,
      'old_total_credits', v_old_total_credits,
      'new_base_credits', v_old_base_credits + p_base_credits_to_add,
      'new_additional_credits', v_old_additional_credits + p_additional_credits_to_add,
      'new_total_credits', v_old_total_credits + p_base_credits_to_add + p_additional_credits_to_add,
      'restored_at', NOW(),
      'additional_metadata', p_metadata
    )
  );
  
  RETURN TRUE;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.restore_user_credits TO authenticated;

-- Restore Starter user (b360ea1b-4e71-4f0a-aef4-fa24cadc230f)
SELECT public.restore_user_credits(
  'b360ea1b-4e71-4f0a-aef4-fa24cadc230f'::UUID,
  59, -- Restore from -9 to 50 base credits
  500, -- Restore full additional credits
  'Bug fix: Rapid credit consumption incident on 2025-10-01',
  jsonb_build_object(
    'bug_timeframe', '2025-10-01 08:53:22 to 08:53:26 UTC (4 seconds)',
    'transactions_affected', 540,
    'time_span_seconds', 4.004,
    'transactions_per_second', 134.86,
    'tier', 'starter',
    'bug_description', 'Infinite loop in useCredits hook caused rapid consumption'
  )
);

-- Restore Free user (96424520-8867-47a3-b6c1-dc07fadbd45c)
SELECT public.restore_user_credits(
  '96424520-8867-47a3-b6c1-dc07fadbd45c'::UUID,
  50, -- Restore full base credits
  0, -- No additional credits for free tier
  'Bug fix: Rapid credit consumption incident on 2025-10-01',
  jsonb_build_object(
    'bug_timeframe', '2025-10-01 09:05:35 to 09:20:36 UTC',
    'transactions_affected', 36,
    'time_span_seconds', 901.4,
    'tier', 'free',
    'bug_description', 'Infinite loop in useCredits hook caused rapid consumption'
  )
);
