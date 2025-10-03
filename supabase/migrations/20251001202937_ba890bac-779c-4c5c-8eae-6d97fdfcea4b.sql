-- Fix double-deduction bug in chatbot credit system
-- 1. Update consume_chatbot_credits to NOT deduct from main wallet during consumption
-- 2. Restore incorrectly deducted credits

-- First, fix the consume_chatbot_credits function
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
  INSERT INTO public.credit_transactions (user_id, credits_used, action_type, action_metadata)
  VALUES (p_user_id, p_credits_to_consume, 'chatbot_usage_tracked', 
    jsonb_build_object(
      'source', 'chatbot_allocation',
      'allocated_credits_remaining', remaining_credits - p_credits_to_consume,
      'note', 'Credits consumed from allocation only, main wallet unaffected'
    ));
  
  RETURN TRUE;
END;
$function$;

-- Now restore credits for the affected user
-- Based on the screenshot showing -5 credits, we need to add those back
DO $$
DECLARE
  affected_user_id UUID;
  credits_to_restore INTEGER;
BEGIN
  -- Find user with negative balance
  SELECT user_id, ABS(base_credits_remaining) INTO affected_user_id, credits_to_restore
  FROM public.user_credits
  WHERE base_credits_remaining < 0
  LIMIT 1;
  
  IF affected_user_id IS NOT NULL THEN
    -- Restore the incorrectly deducted credits
    PERFORM public.restore_user_credits(
      affected_user_id,
      credits_to_restore, -- base credits
      0, -- additional credits
      'Fixed double-deduction bug in chatbot credit system',
      jsonb_build_object(
        'bug_type', 'chatbot_allocation_double_deduction',
        'credits_restored', credits_to_restore,
        'fix_date', NOW()
      )
    );
    
    RAISE NOTICE 'Restored % credits to user %', credits_to_restore, affected_user_id;
  ELSE
    RAISE NOTICE 'No users found with negative balance';
  END IF;
END $$;