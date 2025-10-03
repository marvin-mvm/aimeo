
-- Fix user with negative credits
UPDATE user_credits
SET 
  base_credits_remaining = 50,
  base_credits_total = 50,
  credits_remaining = 50,
  total_credits = 50,
  base_credits_reset_date = CURRENT_DATE + INTERVAL '1 month',
  updated_at = NOW()
WHERE base_credits_remaining < 0 
   OR additional_credits_remaining < 0 
   OR credits_remaining < 0;

-- Add check constraints to prevent negative credits in the future
ALTER TABLE user_credits 
  ADD CONSTRAINT check_base_credits_remaining_non_negative 
  CHECK (base_credits_remaining >= 0);

ALTER TABLE user_credits 
  ADD CONSTRAINT check_additional_credits_remaining_non_negative 
  CHECK (additional_credits_remaining >= 0);

ALTER TABLE user_credits 
  ADD CONSTRAINT check_credits_remaining_non_negative 
  CHECK (credits_remaining >= 0);

-- Log the fix using allowed action_type 'tier_upgrade' (closest match)
INSERT INTO credit_transactions (user_id, credits_used, action_type, action_metadata)
SELECT 
  user_id,
  0,
  'tier_upgrade',
  jsonb_build_object(
    'fixed_at', NOW(),
    'reason', 'automatic_negative_credits_correction',
    'credits_restored', 50,
    'fix_type', 'negative_balance_reset'
  )
FROM user_credits
WHERE updated_at >= NOW() - INTERVAL '1 minute';
