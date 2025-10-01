
-- Add 'allocation_sync_fix' to the allowed action_type values
ALTER TABLE public.credit_transactions DROP CONSTRAINT IF EXISTS credit_transactions_action_type_check;

ALTER TABLE public.credit_transactions ADD CONSTRAINT credit_transactions_action_type_check 
CHECK (action_type = ANY (ARRAY[
  'search'::text,
  'ai_summary'::text,
  'ai_persona'::text,
  'tier_upgrade'::text,
  'tier_downgrade'::text,
  'payment_success'::text,
  'subscription_renewed'::text,
  'subscription_expired'::text,
  'subscription_cancelled'::text,
  'credit_restoration'::text,
  'tier_state_change'::text,
  'subscription_status_change'::text,
  'auto_tier_correction'::text,
  'auto_tier_downgrade'::text,
  'orphaned_payment_fix'::text,
  'link_analysis'::text,
  'content_analysis'::text,
  'personal_chatbot'::text,
  'allocation_sync_fix'::text  -- New action type for fixing sync issues
]));

COMMENT ON CONSTRAINT credit_transactions_action_type_check ON public.credit_transactions 
IS 'Allowed action types for credit transactions including allocation sync fixes';
