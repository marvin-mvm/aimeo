-- Fix action_type violations in consume_chatbot_credits function
-- The function was using 'chatbot_usage_tracked' which is not an allowed action type
-- Change to 'personal_chatbot' which matches the personal-chatbot edge function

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
  
  -- Check if reset is needed for allocation
  IF current_allocation.reset_date <= CURRENT_DATE THEN
    UPDATE public.chatbot_credit_allocation
    SET 
      consumed_credits = 0,
      allocation_consumed = 0,
      reset_date = CURRENT_DATE + INTERVAL '1 month',
      updated_at = now()
    WHERE user_id = p_user_id;
    
    current_allocation.consumed_credits := 0;
    current_allocation.allocation_consumed := 0;
  END IF;
  
  -- Calculate remaining allocated credits (based on allocation_consumed)
  remaining_credits := current_allocation.allocated_credits - current_allocation.allocation_consumed;
  
  -- Check if enough allocated credits available
  IF remaining_credits < p_credits_to_consume THEN
    RETURN FALSE;
  END IF;
  
  -- IMPORTANT: Do NOT deduct from main wallet here!
  -- Credits were already moved from main wallet during allocation.
  -- We only update the allocation counters.
  
  -- Update both consumed_credits (monthly cumulative) and allocation_consumed (per allocation period)
  UPDATE public.chatbot_credit_allocation
  SET 
    consumed_credits = consumed_credits + p_credits_to_consume,
    allocation_consumed = allocation_consumed + p_credits_to_consume,
    updated_at = now()
  WHERE user_id = p_user_id;
  
  -- Log the chatbot usage for analytics (no credit deduction, just tracking)
  -- FIXED: Use 'personal_chatbot' instead of 'chatbot_usage_tracked'
  INSERT INTO public.credit_transactions (user_id, credits_used, action_type, action_metadata)
  VALUES (p_user_id, p_credits_to_consume, 'personal_chatbot', 
    jsonb_build_object(
      'source', 'chatbot_allocation',
      'allocated_credits_remaining', remaining_credits - p_credits_to_consume,
      'note', 'Credits consumed from allocation only, main wallet unaffected'
    ));
  
  RETURN TRUE;
END;
$function$;