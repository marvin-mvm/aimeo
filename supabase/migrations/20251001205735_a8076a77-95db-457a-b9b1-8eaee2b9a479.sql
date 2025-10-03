-- Fix allocation calculation bug and restore affected user credits
-- The bug: edge function was using consumed_credits (monthly) instead of allocation_consumed (per-allocation)
-- This caused massive over-deductions when setting allocations

-- User fe3bdc87-557e-47f8-a503-23739cd6fb57 went from 5 credits to -1 when allocating 1 credit
-- They should have gone from 5 to 4 (or stayed at 5 if allocation_consumed was already accounted for)
-- Need to restore 6 credits

-- Restore credits for the specific affected user
DO $$
DECLARE
  target_user_id UUID := 'fe3bdc87-557e-47f8-a503-23739cd6fb57';
  current_balance INTEGER;
  allocation_consumed INTEGER;
  credits_to_restore INTEGER;
BEGIN
  -- Get current state
  SELECT 
    (uc.base_credits_remaining + uc.additional_credits_remaining),
    COALESCE(ca.allocation_consumed, 0)
  INTO current_balance, allocation_consumed
  FROM user_credits uc
  LEFT JOIN chatbot_credit_allocation ca ON ca.user_id = uc.user_id
  WHERE uc.user_id = target_user_id;
  
  -- Calculate restoration amount
  -- User went from 5 to -1, so restore 6 credits
  credits_to_restore := 6;
  
  RAISE NOTICE 'Current balance: %, Allocation consumed: %, Restoring: %', 
    current_balance, allocation_consumed, credits_to_restore;
  
  -- Restore the credits
  PERFORM public.restore_user_credits(
    target_user_id,
    credits_to_restore, -- base credits
    0, -- additional credits
    'Fixed allocation calculation bug - used consumed_credits instead of allocation_consumed',
    jsonb_build_object(
      'bug_type', 'allocation_calculation_wrong_field',
      'old_balance', current_balance,
      'credits_restored', credits_to_restore,
      'fix_date', NOW(),
      'explanation', 'Edge function was using monthly consumed_credits instead of per-allocation allocation_consumed, causing over-deduction'
    )
  );
  
  -- Reset allocation state to clean slate
  UPDATE chatbot_credit_allocation
  SET 
    allocated_credits = 0,
    allocation_consumed = 0,
    updated_at = NOW()
  WHERE user_id = target_user_id;
  
  RAISE NOTICE 'Successfully restored % credits and reset allocation for user %', 
    credits_to_restore, target_user_id;
END $$;