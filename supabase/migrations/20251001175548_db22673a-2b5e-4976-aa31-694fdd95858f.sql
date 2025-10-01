-- Add a function to detect credit synchronization issues
CREATE OR REPLACE FUNCTION public.detect_credit_sync_issues()
RETURNS TABLE(
  user_id uuid,
  allocated_credits integer,
  consumed_credits integer,
  remaining_allocated integer,
  main_credits_remaining integer,
  sync_issue text,
  severity text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  RETURN QUERY
  SELECT 
    ca.user_id,
    ca.allocated_credits,
    ca.consumed_credits,
    (ca.allocated_credits - ca.consumed_credits) as remaining_allocated,
    (uc.base_credits_remaining + uc.additional_credits_remaining) as main_credits_remaining,
    CASE
      WHEN ca.consumed_credits > ca.allocated_credits THEN 'Consumed more than allocated'
      WHEN (ca.allocated_credits - ca.consumed_credits) > (uc.base_credits_remaining + uc.additional_credits_remaining) THEN 'Allocation exceeds main credits'
      WHEN ca.consumed_credits < 0 THEN 'Negative consumed credits'
      WHEN ca.allocated_credits < 0 THEN 'Negative allocated credits'
      ELSE 'Unknown issue'
    END as sync_issue,
    CASE
      WHEN ca.consumed_credits > ca.allocated_credits THEN 'CRITICAL'
      WHEN (ca.allocated_credits - ca.consumed_credits) > (uc.base_credits_remaining + uc.additional_credits_remaining) THEN 'HIGH'
      WHEN ca.consumed_credits < 0 OR ca.allocated_credits < 0 THEN 'CRITICAL'
      ELSE 'MEDIUM'
    END as severity
  FROM public.chatbot_credit_allocation ca
  JOIN public.user_credits uc ON uc.user_id = ca.user_id
  WHERE 
    -- Detect various sync issues
    ca.consumed_credits > ca.allocated_credits -- Over-consumed
    OR (ca.allocated_credits - ca.consumed_credits) > (uc.base_credits_remaining + uc.additional_credits_remaining) -- Allocation exceeds available
    OR ca.consumed_credits < 0 -- Invalid consumed
    OR ca.allocated_credits < 0; -- Invalid allocated
END;
$function$;

-- Add a function to get credit sync status for a specific user
CREATE OR REPLACE FUNCTION public.check_user_credit_sync(p_user_id uuid)
RETURNS TABLE(
  allocated_credits integer,
  consumed_credits integer,
  remaining_allocated integer,
  main_credits_remaining integer,
  is_synchronized boolean,
  issue_description text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_allocation RECORD;
  v_main_credits RECORD;
BEGIN
  -- Get chatbot allocation
  SELECT 
    ca.allocated_credits,
    ca.consumed_credits,
    (ca.allocated_credits - ca.consumed_credits) as remaining
  INTO v_allocation
  FROM public.chatbot_credit_allocation ca
  WHERE ca.user_id = p_user_id;
  
  -- Get main credits
  SELECT 
    (uc.base_credits_remaining + uc.additional_credits_remaining) as total_remaining
  INTO v_main_credits
  FROM public.user_credits uc
  WHERE uc.user_id = p_user_id;
  
  -- Return sync status
  RETURN QUERY
  SELECT 
    v_allocation.allocated_credits,
    v_allocation.consumed_credits,
    v_allocation.remaining as remaining_allocated,
    v_main_credits.total_remaining as main_credits_remaining,
    CASE
      WHEN v_allocation.consumed_credits <= v_allocation.allocated_credits 
        AND v_allocation.remaining <= v_main_credits.total_remaining
        AND v_allocation.consumed_credits >= 0
        AND v_allocation.allocated_credits >= 0
      THEN true
      ELSE false
    END as is_synchronized,
    CASE
      WHEN v_allocation.consumed_credits > v_allocation.allocated_credits 
        THEN 'Consumed credits exceed allocated credits'
      WHEN v_allocation.remaining > v_main_credits.total_remaining 
        THEN 'Remaining allocation exceeds available main credits'
      WHEN v_allocation.consumed_credits < 0 
        THEN 'Negative consumed credits detected'
      WHEN v_allocation.allocated_credits < 0 
        THEN 'Negative allocated credits detected'
      ELSE 'Credits are synchronized'
    END as issue_description;
END;
$function$;

-- Add a view for easy monitoring
CREATE OR REPLACE VIEW public.credit_sync_monitor AS
SELECT 
  ca.user_id,
  ca.allocated_credits,
  ca.consumed_credits,
  (ca.allocated_credits - ca.consumed_credits) as remaining_allocated,
  (uc.base_credits_remaining + uc.additional_credits_remaining) as main_credits_remaining,
  uc.tier,
  uc.subscription_status,
  ca.reset_date as allocation_reset_date,
  uc.base_credits_reset_date,
  CASE
    WHEN ca.consumed_credits > ca.allocated_credits THEN false
    WHEN (ca.allocated_credits - ca.consumed_credits) > (uc.base_credits_remaining + uc.additional_credits_remaining) THEN false
    WHEN ca.consumed_credits < 0 THEN false
    WHEN ca.allocated_credits < 0 THEN false
    ELSE true
  END as is_synchronized
FROM public.chatbot_credit_allocation ca
JOIN public.user_credits uc ON uc.user_id = ca.user_id;