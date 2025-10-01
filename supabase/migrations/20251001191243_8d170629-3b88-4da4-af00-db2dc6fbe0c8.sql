-- Simplified function without transaction logging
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
    
    RETURN QUERY SELECT v_consumed, v_new_consumed, v_allocated, true;
  ELSE
    RETURN QUERY SELECT v_consumed, v_new_consumed, v_allocated, false;
  END IF;
END;
$$;