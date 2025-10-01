
-- Create a function to fix legacy allocation sync issues
CREATE OR REPLACE FUNCTION public.fix_allocation_sync_issues()
RETURNS TABLE(
  user_id UUID,
  old_allocation INTEGER,
  new_allocation INTEGER,
  consumed_credits INTEGER,
  main_credits_available INTEGER,
  action_taken TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  fixed_count INTEGER := 0;
BEGIN
  -- Fix allocations that exceed available main credits
  UPDATE public.chatbot_credit_allocation ca
  SET 
    allocated_credits = (
      SELECT (uc.base_credits_remaining + uc.additional_credits_remaining)
      FROM public.user_credits uc
      WHERE uc.user_id = ca.user_id
    ),
    updated_at = NOW()
  FROM public.user_credits uc
  WHERE ca.user_id = uc.user_id
    AND (ca.allocated_credits - ca.consumed_credits) > (uc.base_credits_remaining + uc.additional_credits_remaining);
  
  GET DIAGNOSTICS fixed_count = ROW_COUNT;
  
  -- Log the fixes
  INSERT INTO public.credit_transactions (user_id, credits_used, action_type, action_metadata)
  SELECT 
    ca.user_id,
    0,
    'allocation_sync_fix',
    jsonb_build_object(
      'old_allocation', ca.allocated_credits,
      'new_allocation', (uc.base_credits_remaining + uc.additional_credits_remaining),
      'consumed_credits', ca.consumed_credits,
      'main_credits_available', (uc.base_credits_remaining + uc.additional_credits_remaining),
      'reason', 'legacy_allocation_cleanup',
      'fixed_at', NOW()
    )
  FROM public.chatbot_credit_allocation ca
  JOIN public.user_credits uc ON uc.user_id = ca.user_id
  WHERE ca.updated_at >= NOW() - INTERVAL '1 minute'; -- Just fixed records
  
  -- Return information about what was fixed
  RETURN QUERY
  SELECT 
    ca.user_id,
    CAST((ct.action_metadata->>'old_allocation') AS INTEGER) as old_allocation,
    ca.allocated_credits as new_allocation,
    ca.consumed_credits,
    (uc.base_credits_remaining + uc.additional_credits_remaining) as main_credits_available,
    format('Fixed allocation from %s to %s credits', 
      ct.action_metadata->>'old_allocation', 
      ca.allocated_credits::text) as action_taken
  FROM public.chatbot_credit_allocation ca
  JOIN public.user_credits uc ON uc.user_id = ca.user_id
  JOIN public.credit_transactions ct ON ct.user_id = ca.user_id
  WHERE ct.action_type = 'allocation_sync_fix'
    AND ct.created_at >= NOW() - INTERVAL '1 minute'
  ORDER BY ca.user_id;
    
  RAISE NOTICE 'Fixed % allocation sync issues', fixed_count;
END;
$$;

COMMENT ON FUNCTION public.fix_allocation_sync_issues() IS 'Fixes chatbot credit allocations that exceed available main credits';
