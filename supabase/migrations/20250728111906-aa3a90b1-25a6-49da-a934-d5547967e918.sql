-- Update the subscription status check constraint to include 'pending_payment'
ALTER TABLE public.user_credits 
DROP CONSTRAINT IF EXISTS user_credits_subscription_status_check;

ALTER TABLE public.user_credits 
ADD CONSTRAINT user_credits_subscription_status_check 
CHECK (subscription_status IN ('inactive', 'active', 'cancelled', 'past_due', 'expired', 'pending_payment'));