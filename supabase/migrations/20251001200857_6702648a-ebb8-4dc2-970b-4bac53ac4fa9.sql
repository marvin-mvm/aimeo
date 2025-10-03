-- Update the get_or_create_chatbot_allocation function to use allocation_consumed for remaining
CREATE OR REPLACE FUNCTION public.get_or_create_chatbot_allocation(p_user_id uuid)
RETURNS TABLE(
  id uuid,
  allocated_credits integer,
  consumed_credits integer,
  remaining_credits integer,
  reset_date date
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  allocation_record RECORD;
BEGIN
  -- Try to get existing allocation
  SELECT * INTO allocation_record
  FROM public.chatbot_credit_allocation
  WHERE user_id = p_user_id;
  
  -- If no allocation exists, create one
  IF NOT FOUND THEN
    INSERT INTO public.chatbot_credit_allocation (user_id, allocated_credits, consumed_credits, allocation_consumed, reset_date)
    VALUES (p_user_id, 0, 0, 0, CURRENT_DATE + INTERVAL '1 month')
    RETURNING * INTO allocation_record;
  END IF;
  
  -- Check if reset is needed (monthly reset)
  IF allocation_record.reset_date <= CURRENT_DATE THEN
    UPDATE public.chatbot_credit_allocation
    SET 
      consumed_credits = 0,
      allocation_consumed = 0,
      reset_date = CURRENT_DATE + INTERVAL '1 month',
      updated_at = now()
    WHERE user_id = p_user_id
    RETURNING * INTO allocation_record;
  END IF;
  
  -- Return the allocation data with remaining based on allocation_consumed
  RETURN QUERY
  SELECT 
    allocation_record.id,
    allocation_record.allocated_credits,
    allocation_record.consumed_credits,
    (allocation_record.allocated_credits - allocation_record.allocation_consumed) as remaining_credits,
    allocation_record.reset_date;
END;
$function$;

-- Update consume_chatbot_credits to increment both counters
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
  
  -- Check if user has enough main credits available
  SELECT (base_credits_remaining + additional_credits_remaining) INTO main_credits_available
  FROM public.user_credits
  WHERE user_id = p_user_id;
  
  IF main_credits_available IS NULL OR main_credits_available < p_credits_to_consume THEN
    -- Not enough main credits
    RETURN FALSE;
  END IF;
  
  -- Consume from main user_credits pool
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
  
  -- Update both consumed_credits (monthly cumulative) and allocation_consumed (per allocation period)
  UPDATE public.chatbot_credit_allocation
  SET 
    consumed_credits = consumed_credits + p_credits_to_consume,
    allocation_consumed = allocation_consumed + p_credits_to_consume,
    updated_at = now()
  WHERE user_id = p_user_id;
  
  RETURN TRUE;
END;
$function$;