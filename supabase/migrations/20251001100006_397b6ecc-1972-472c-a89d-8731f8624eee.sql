
-- First, update the constraint to allow payment-related action types
ALTER TABLE public.credit_transactions 
DROP CONSTRAINT IF EXISTS credit_transactions_action_type_check;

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
  'subscription_status_change'::text,
  -- Payment and subscription action types
  'payment_success'::text,
  'payment_failed'::text,
  'payment_pending'::text,
  'payment_processing_failed'::text,
  'subscription_created'::text,
  'subscription_activated'::text,
  'subscription_cancelled'::text,
  'subscription_suspended'::text,
  'subscription_renewed'::text
]));

-- Update credits_used constraint to allow negative values for payment records
ALTER TABLE public.credit_transactions
DROP CONSTRAINT IF EXISTS credit_transactions_credits_used_check;

ALTER TABLE public.credit_transactions
ADD CONSTRAINT credit_transactions_credits_used_check 
CHECK (
  (credits_used >= 0) OR 
  (action_type IN (
    'tier_upgrade', 
    'credit_restoration', 
    'orphaned_payment_fix', 
    'auto_tier_correction',
    'payment_success',
    'payment_failed',
    'payment_pending',
    'subscription_created',
    'subscription_activated',
    'subscription_renewed'
  ))
);

-- Add comment explaining payment tracking
COMMENT ON COLUMN public.credit_transactions.action_type IS 
'Type of action performed. Payment types: payment_success (successful payment), payment_failed (failed payment), payment_pending (pending payment), subscription_created (subscription started), subscription_renewed (recurring payment)';

COMMENT ON COLUMN public.credit_transactions.amount_paid IS 
'Amount paid for payment transactions. Used for billing history display. Should be populated for all payment_success and subscription_renewed events';
