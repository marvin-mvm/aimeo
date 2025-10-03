-- Fix the edge function verification issue and restore affected user credits
-- User 0cdeab7f-6bb7-4e2e-994c-af1ab5c125d0 has 0 credits but consumed 5 chatbot credits

-- Restore credits for users who hit 0 due to double deduction
DO $$
DECLARE
  affected_user_record RECORD;
  total_fixed INTEGER := 0;
BEGIN
  -- Find users with 0 or negative credits who have chatbot consumption history
  FOR affected_user_record IN
    SELECT 
      ca.user_id,
      ca.consumed_credits,
      uc.base_credits_remaining,
      uc.additional_credits_remaining
    FROM chatbot_credit_allocation ca
    JOIN user_credits uc ON uc.user_id = ca.user_id
    WHERE ca.consumed_credits > 0  -- They used chatbot
      AND (uc.base_credits_remaining + uc.additional_credits_remaining) <= 0  -- They're at or below 0
      AND ca.consumed_credits <= 50  -- Reasonable amount to restore
  LOOP
    -- Restore the consumed credits
    PERFORM public.restore_user_credits(
      affected_user_record.user_id,
      affected_user_record.consumed_credits, -- base credits
      0, -- additional credits
      'Fixed double-deduction bug - restored credits consumed by chatbot',
      jsonb_build_object(
        'bug_type', 'chatbot_allocation_double_deduction',
        'consumed_credits', affected_user_record.consumed_credits,
        'old_balance', affected_user_record.base_credits_remaining + affected_user_record.additional_credits_remaining,
        'fix_date', NOW()
      )
    );
    
    total_fixed := total_fixed + 1;
    RAISE NOTICE 'Restored % credits to user %', affected_user_record.consumed_credits, affected_user_record.user_id;
  END LOOP;
  
  RAISE NOTICE 'Total users fixed: %', total_fixed;
END $$;