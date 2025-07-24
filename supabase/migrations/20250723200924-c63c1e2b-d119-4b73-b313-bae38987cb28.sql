-- Add 'tier_upgrade' and other missing action types to credit_transactions table
ALTER TABLE credit_transactions 
DROP CONSTRAINT IF EXISTS credit_transactions_action_type_check;

ALTER TABLE credit_transactions 
ADD CONSTRAINT credit_transactions_action_type_check 
CHECK (action_type IN (
  'ai_summary_generation',
  'aimeo_markdown_generation', 
  'link_analysis',
  'persona_generation',
  'tier_upgrade',
  'subscription_expired',
  'ai_persona',
  'ai_summary',
  'search'
));