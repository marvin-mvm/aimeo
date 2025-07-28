-- Drop the existing constraint that's preventing tier upgrades
ALTER TABLE public.credit_transactions DROP CONSTRAINT IF EXISTS credit_transactions_credits_used_check;

-- Add a new constraint that allows credits_used = 0 for tier_upgrade actions
ALTER TABLE public.credit_transactions 
ADD CONSTRAINT credit_transactions_credits_used_check 
CHECK (
  credits_used >= 0 AND 
  (credits_used > 0 OR action_type = 'tier_upgrade')
);