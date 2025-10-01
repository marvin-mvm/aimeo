-- Drop the existing check constraint on credit_transactions.action_type
ALTER TABLE public.credit_transactions 
DROP CONSTRAINT IF EXISTS credit_transactions_action_type_check;

-- Add the updated check constraint that includes personal_chatbot
ALTER TABLE public.credit_transactions
ADD CONSTRAINT credit_transactions_action_type_check 
CHECK (action_type IN (
  'search', 
  'ai_summary', 
  'ai_persona', 
  'tier_upgrade', 
  'tier_downgrade',
  'payment_success',
  'subscription_renewed',
  'subscription_expired',
  'subscription_cancelled',
  'credit_restoration',
  'tier_state_change',
  'subscription_status_change',
  'auto_tier_correction',
  'auto_tier_downgrade',
  'orphaned_payment_fix',
  'link_analysis',
  'content_analysis',
  'personal_chatbot'
));