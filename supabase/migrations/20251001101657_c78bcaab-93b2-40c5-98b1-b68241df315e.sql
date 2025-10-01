-- Function to manually log missed payments (for admin use)
CREATE OR REPLACE FUNCTION public.log_manual_payment(
  p_user_id UUID,
  p_amount DECIMAL(10,2),
  p_payment_date TIMESTAMPTZ,
  p_subscription_id TEXT,
  p_reason TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Insert the manual payment record
  INSERT INTO public.credit_transactions (
    user_id,
    credits_used,
    action_type,
    action_metadata,
    amount_paid,
    created_at
  )
  VALUES (
    p_user_id,
    0,
    'subscription_renewed',
    jsonb_build_object(
      'subscription_id', p_subscription_id,
      'payment_type', 'recurring',
      'manually_logged', true,
      'reason', p_reason,
      'logged_at', NOW(),
      'logged_by', 'admin'
    ),
    p_amount,
    p_payment_date
  );
  
  RETURN TRUE;
END;
$$;

COMMENT ON FUNCTION public.log_manual_payment IS 
'Manually logs a payment that was missed by the webhook. Used for retroactive billing history corrections when payments are verified in PayPal but not logged in the system.';

-- Now log the September payment for the user
SELECT public.log_manual_payment(
  'b360ea1b-4e71-4f0a-aef4-fa24cadc230f'::uuid,
  5.00,
  '2025-09-05 15:36:46+00'::timestamptz,
  'I-FYR9YSVLFRDJ',
  'September 2025 recurring payment - verified in PayPal dashboard but webhook failed to fire'
);