
-- Manually promote admin@example.com to premium/starter tier for testing
-- User ID: 96424520-8867-47a3-b6c1-dc07fadbd45c

UPDATE public.user_credits
SET 
  tier = 'starter',
  subscription_status = 'active',
  subscription_start_date = now(),
  last_payment_date = now(),
  paypal_subscription_id = 'I-TEST-ADMIN-SUBSCRIPTION', -- Test subscription ID
  base_credits_total = 50,
  base_credits_remaining = 50,
  base_credits_reset_date = CURRENT_DATE + INTERVAL '1 month',
  additional_credits_total = 500,
  additional_credits_remaining = 500,
  additional_credits_reset_date = CURRENT_DATE + INTERVAL '1 month',
  credits_remaining = 550,
  total_credits = 550,
  updated_at = now()
WHERE user_id = '96424520-8867-47a3-b6c1-dc07fadbd45c';

-- Log the manual upgrade for tracking
INSERT INTO public.credit_transactions (user_id, credits_used, action_type, action_metadata, amount_paid)
VALUES (
  '96424520-8867-47a3-b6c1-dc07fadbd45c',
  0,
  'tier_upgrade',
  jsonb_build_object(
    'new_tier', 'starter',
    'subscription_id', 'I-TEST-ADMIN-SUBSCRIPTION',
    'additional_credits_granted', 500,
    'amount', 5.00,
    'manually_promoted', true,
    'promoted_for', 'testing_cancellation_functionality',
    'promoted_at', now()
  ),
  5.00
);
