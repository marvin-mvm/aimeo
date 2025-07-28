-- Add amount_paid column to credit_transactions table
ALTER TABLE public.credit_transactions 
ADD COLUMN amount_paid DECIMAL(10,2);

-- Update existing records with correct historical amounts
-- Set $7.00 for starter tier upgrades (historical price)
UPDATE public.credit_transactions 
SET amount_paid = 7.00 
WHERE action_type = 'tier_upgrade' 
AND action_metadata->>'new_tier' = 'starter'
AND amount_paid IS NULL;

-- Set $5.00 for any recent starter upgrades (current price)
-- This is a conservative approach - you may want to adjust based on when the price changed
UPDATE public.credit_transactions 
SET amount_paid = 5.00 
WHERE action_type = 'tier_upgrade' 
AND action_metadata->>'new_tier' = 'starter'
AND created_at >= '2024-12-01'  -- Adjust this date based on when price changed
AND amount_paid IS NULL;