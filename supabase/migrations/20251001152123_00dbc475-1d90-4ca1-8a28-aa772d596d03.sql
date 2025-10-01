-- Update consume_chatbot_credits to also log transactions
CREATE OR REPLACE FUNCTION public.consume_chatbot_credits(p_user_id uuid, p_credits_to_consume integer)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  current_allocation RECORD;
  remaining_credits INTEGER;
BEGIN
  -- Get current allocation
  SELECT * INTO current_allocation
  FROM public.chatbot_credit_allocation
  WHERE user_id = p_user_id;
  
  -- If no allocation exists, return false
  IF NOT FOUND THEN
    RETURN FALSE;
  END IF;
  
  -- Check if reset is needed
  IF current_allocation.reset_date <= CURRENT_DATE THEN
    UPDATE public.chatbot_credit_allocation
    SET 
      consumed_credits = 0,
      reset_date = CURRENT_DATE + INTERVAL '1 month',
      updated_at = now()
    WHERE user_id = p_user_id;
    
    current_allocation.consumed_credits := 0;
  END IF;
  
  -- Calculate remaining credits
  remaining_credits := current_allocation.allocated_credits - current_allocation.consumed_credits;
  
  -- Check if enough credits available
  IF remaining_credits < p_credits_to_consume THEN
    RETURN FALSE;
  END IF;
  
  -- Consume credits
  UPDATE public.chatbot_credit_allocation
  SET 
    consumed_credits = consumed_credits + p_credits_to_consume,
    updated_at = now()
  WHERE user_id = p_user_id;
  
  -- Log transaction to credit_transactions
  INSERT INTO public.credit_transactions (user_id, credits_used, action_type, action_metadata)
  VALUES (p_user_id, p_credits_to_consume, 'personal_chatbot', 
    jsonb_build_object(
      'source', 'chatbot_allocation',
      'consumed_from_allocation', true
    ));
  
  RETURN TRUE;
END;
$function$;