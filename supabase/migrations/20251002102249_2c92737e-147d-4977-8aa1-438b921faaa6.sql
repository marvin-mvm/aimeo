-- Fix credit_transactions action_type constraint to include 'credit_allocation'
ALTER TABLE credit_transactions DROP CONSTRAINT IF EXISTS credit_transactions_action_type_check;

ALTER TABLE credit_transactions ADD CONSTRAINT credit_transactions_action_type_check 
CHECK (action_type IN (
  'search', 
  'ai_summary', 
  'personal_chatbot', 
  'tier_upgrade', 
  'subscription_status_change', 
  'tier_state_change', 
  'subscription_expired', 
  'credit_restoration', 
  'ai_persona', 
  'allocation_sync_fix', 
  'subscription_renewed', 
  'credit_allocation'
));