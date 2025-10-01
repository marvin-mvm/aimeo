-- Fix the consume_chatbot_credits function to also deduct from main user_credits
CREATE OR REPLACE FUNCTION public.consume_chatbot_credits(p_user_id uuid, p_credits_to_consume integer)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  current_allocation RECORD;
  remaining_credits INTEGER;
  main_credits_available INTEGER;
  consume_from_main_success BOOLEAN;
BEGIN
  -- Get current allocation
  SELECT * INTO current_allocation
  FROM public.chatbot_credit_allocation
  WHERE user_id = p_user_id;
  
  -- If no allocation exists, return false
  IF NOT FOUND THEN
    RETURN FALSE;
  END IF;
  
  -- Check if reset is needed for allocation
  IF current_allocation.reset_date <= CURRENT_DATE THEN
    UPDATE public.chatbot_credit_allocation
    SET 
      consumed_credits = 0,
      reset_date = CURRENT_DATE + INTERVAL '1 month',
      updated_at = now()
    WHERE user_id = p_user_id;
    
    current_allocation.consumed_credits := 0;
  END IF;
  
  -- Calculate remaining allocated credits
  remaining_credits := current_allocation.allocated_credits - current_allocation.consumed_credits;
  
  -- Check if enough allocated credits available
  IF remaining_credits < p_credits_to_consume THEN
    RETURN FALSE;
  END IF;
  
  -- Check if user has enough main credits available
  SELECT (base_credits_remaining + additional_credits_remaining) INTO main_credits_available
  FROM public.user_credits
  WHERE user_id = p_user_id;
  
  IF main_credits_available IS NULL OR main_credits_available < p_credits_to_consume THEN
    -- Not enough main credits
    RETURN FALSE;
  END IF;
  
  -- CRITICAL FIX: Consume from main user_credits pool
  SELECT public.consume_credits(
    p_user_id, 
    p_credits_to_consume, 
    'personal_chatbot',
    jsonb_build_object(
      'source', 'chatbot_allocation',
      'allocated_credits_before', remaining_credits
    )
  ) INTO consume_from_main_success;
  
  -- If main credit consumption failed, don't consume from allocation
  IF NOT consume_from_main_success THEN
    RETURN FALSE;
  END IF;
  
  -- Now consume from chatbot allocation (tracking purposes)
  UPDATE public.chatbot_credit_allocation
  SET 
    consumed_credits = consumed_credits + p_credits_to_consume,
    updated_at = now()
  WHERE user_id = p_user_id;
  
  -- Note: credit_transactions already logged by consume_credits function
  
  RETURN TRUE;
END;
$function$;