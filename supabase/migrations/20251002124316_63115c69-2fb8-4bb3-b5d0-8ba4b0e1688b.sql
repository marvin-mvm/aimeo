-- Update consume_chatbot_credits function to support idempotency
CREATE OR REPLACE FUNCTION consume_chatbot_credits(
  p_user_id UUID,
  p_credits_to_consume INT,
  p_idempotency_key TEXT DEFAULT NULL
)
RETURNS TABLE (
  success BOOLEAN,
  remaining INT,
  error_message TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_allocation_id UUID;
  v_allocated_credits INT;
  v_allocation_consumed INT;
  v_remaining_credits INT;
  v_existing_transaction_id UUID;
BEGIN
  -- Lock the allocation row for this user
  SELECT id, allocated_credits, allocation_consumed, (allocated_credits - allocation_consumed)
  INTO v_allocation_id, v_allocated_credits, v_allocation_consumed, v_remaining_credits
  FROM chatbot_credit_allocation
  WHERE user_id = p_user_id
  FOR UPDATE;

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

  -- Verify sufficient credits
  IF v_remaining_credits < p_credits_to_consume THEN
    RETURN QUERY SELECT FALSE, v_remaining_credits, 'Insufficient allocated credits'::TEXT;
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
      'month', TO_CHAR(NOW(), 'YYYY-MM'),
      'remaining_after', v_remaining_credits,
      'idempotency_key', p_idempotency_key
    )
  );

  RETURN QUERY SELECT TRUE, v_remaining_credits, 'Credits consumed successfully'::TEXT;
END;
$$;