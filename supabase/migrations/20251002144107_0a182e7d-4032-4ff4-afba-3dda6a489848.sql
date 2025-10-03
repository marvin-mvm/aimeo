-- Reset monthly usage analytics to start fresh from zero
-- This gives users a clean slate for tracking from this point forward
TRUNCATE TABLE public.chatbot_usage_analytics;

-- Add stricter validation in consume_chatbot_credits to prevent over-consumption
CREATE OR REPLACE FUNCTION public.consume_chatbot_credits(
  p_user_id uuid,
  p_credits_to_consume integer,
  p_idempotency_key text DEFAULT NULL
)
RETURNS TABLE(success boolean, remaining integer, error_message text)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_allocation_id UUID;
  v_allocated_credits INT;
  v_allocation_consumed INT;
  v_remaining_credits INT;
  v_existing_transaction_id UUID;
  v_month_year TEXT;
BEGIN
  -- CRITICAL: Lock the allocation row IMMEDIATELY to prevent race conditions
  SELECT id, allocated_credits, allocation_consumed, (allocated_credits - allocation_consumed)
  INTO v_allocation_id, v_allocated_credits, v_allocation_consumed, v_remaining_credits
  FROM chatbot_credit_allocation
  WHERE user_id = p_user_id
  FOR UPDATE NOWAIT; -- Use NOWAIT to fail fast if row is locked

  -- Check if allocation exists
  IF v_allocation_id IS NULL THEN
    RETURN QUERY SELECT FALSE, 0, 'No chatbot credit allocation found for this user'::TEXT;
    RETURN;
  END IF;

  -- If idempotency key provided, check for duplicate transaction (within last 5 minutes)
  IF p_idempotency_key IS NOT NULL THEN
    SELECT id INTO v_existing_transaction_id
    FROM credit_transactions
    WHERE user_id = p_user_id
      AND action_type = 'personal_chatbot'
      AND created_at > NOW() - INTERVAL '5 minutes'
      AND action_metadata->>'idempotency_key' = p_idempotency_key
    LIMIT 1;

    IF v_existing_transaction_id IS NOT NULL THEN
      -- Transaction already processed, return success with current remaining
      RETURN QUERY SELECT TRUE, v_remaining_credits, 'Idempotent request - already processed'::TEXT;
      RETURN;
    END IF;
  END IF;

  -- STRICT CHECK: Verify sufficient credits AFTER acquiring lock
  IF v_remaining_credits < p_credits_to_consume THEN
    RETURN QUERY SELECT FALSE, v_remaining_credits, 'Insufficient allocated credits'::TEXT;
    RETURN;
  END IF;

  -- Double-check allocation hasn't been exceeded (defense in depth)
  IF v_allocation_consumed >= v_allocated_credits THEN
    RETURN QUERY SELECT FALSE, 0, 'Credit allocation fully consumed'::TEXT;
    RETURN;
  END IF;

  -- Consume credits atomically
  UPDATE chatbot_credit_allocation
  SET 
    allocation_consumed = allocation_consumed + p_credits_to_consume,
    updated_at = NOW()
  WHERE id = v_allocation_id;

  -- Calculate new remaining
  v_remaining_credits := v_remaining_credits - p_credits_to_consume;

  -- Get current month in UTC (YYYY-MM format)
  v_month_year := TO_CHAR(NOW() AT TIME ZONE 'UTC', 'YYYY-MM');

  -- Update monthly analytics (cumulative, resets on 1st of month)
  INSERT INTO chatbot_usage_analytics (user_id, month_year, total_consumed, total_visitor_messages)
  VALUES (p_user_id, v_month_year, p_credits_to_consume, 1)
  ON CONFLICT (user_id, month_year)
  DO UPDATE SET
    total_consumed = chatbot_usage_analytics.total_consumed + p_credits_to_consume,
    total_visitor_messages = chatbot_usage_analytics.total_visitor_messages + 1,
    updated_at = NOW();

  -- Record transaction with idempotency key
  INSERT INTO credit_transactions (
    user_id,
    action_type,
    credits_used,
    action_metadata
  ) VALUES (
    p_user_id,
    'personal_chatbot',
    p_credits_to_consume,
    jsonb_build_object(
      'operation', 'chatbot_usage',
      'month', v_month_year,
      'remaining_after', v_remaining_credits,
      'idempotency_key', p_idempotency_key
    )
  );

  RETURN QUERY SELECT TRUE, v_remaining_credits, 'Credits consumed successfully'::TEXT;
END;
$$;