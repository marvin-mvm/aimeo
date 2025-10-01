-- Update function to use allowed action_type
CREATE OR REPLACE FUNCTION public.fix_chatbot_allocation_overflow(p_user_id uuid)
RETURNS TABLE(
  old_consumed integer,
  new_consumed integer,
  allocated integer,
  fixed boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_allocated integer;
  v_consumed integer;
  v_new_consumed integer;
BEGIN
  -- Get current allocation
  SELECT allocated_credits, consumed_credits
  INTO v_allocated, v_consumed
  FROM chatbot_credit_allocation
  WHERE user_id = p_user_id;
  
  IF NOT FOUND THEN
    RETURN QUERY SELECT 0, 0, 0, false;
    RETURN;
  END IF;
  
  -- Cap consumed at allocated if it exceeds
  v_new_consumed := LEAST(v_consumed, v_allocated);
  
  -- Update if necessary
  IF v_consumed > v_allocated THEN
    UPDATE chatbot_credit_allocation
    SET consumed_credits = v_new_consumed,
        updated_at = now()
    WHERE user_id = p_user_id;
    
    -- Log the fix using 'chatbot_allocation_adjustment' which is allowed
    INSERT INTO credit_transactions (user_id, credits_used, action_type, action_metadata)
    VALUES (p_user_id, 0, 'chatbot_allocation_adjustment',
      jsonb_build_object(
        'fix_type', 'overflow_correction',
        'old_consumed', v_consumed,
        'new_consumed', v_new_consumed,
        'allocated', v_allocated,
        'overflow_amount', v_consumed - v_allocated,
        'fixed_at', now()
      ));
    
    RETURN QUERY SELECT v_consumed, v_new_consumed, v_allocated, true;
  ELSE
    RETURN QUERY SELECT v_consumed, v_new_consumed, v_allocated, false;
  END IF;
END;
$$;