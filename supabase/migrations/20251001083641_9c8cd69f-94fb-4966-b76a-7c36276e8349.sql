-- Database triggers for tier consistency
-- These triggers automatically maintain tier/subscription consistency

-- 1. Trigger to ensure tier consistency when subscription_status changes
CREATE OR REPLACE FUNCTION public.ensure_tier_consistency()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- If subscription is active and has additional credits, ensure tier is starter
  IF NEW.subscription_status = 'active' AND NEW.additional_credits_total > 0 AND NEW.tier != 'starter' THEN
    NEW.tier := 'starter';
    
    -- Log the automatic correction
    INSERT INTO public.credit_transactions (user_id, credits_used, action_type, action_metadata)
    VALUES (NEW.user_id, 0, 'auto_tier_correction', 
      jsonb_build_object(
        'old_tier', OLD.tier,
        'new_tier', 'starter',
        'reason', 'automatic_consistency_check',
        'subscription_status', NEW.subscription_status
      ));
  END IF;
  
  -- If subscription is cancelled/expired, downgrade to free
  IF NEW.subscription_status IN ('cancelled', 'expired') AND NEW.tier != 'free' THEN
    NEW.tier := 'free';
    NEW.additional_credits_total := 0;
    NEW.additional_credits_remaining := 0;
    
    -- Log the automatic downgrade
    INSERT INTO public.credit_transactions (user_id, credits_used, action_type, action_metadata)
    VALUES (NEW.user_id, 0, 'auto_tier_downgrade', 
      jsonb_build_object(
        'old_tier', OLD.tier,
        'new_tier', 'free',
        'reason', 'subscription_ended',
        'subscription_status', NEW.subscription_status
      ));
  END IF;
  
  RETURN NEW;
END;
$$;

-- Attach trigger to user_credits table
DROP TRIGGER IF EXISTS ensure_tier_consistency_trigger ON public.user_credits;
CREATE TRIGGER ensure_tier_consistency_trigger
  BEFORE UPDATE ON public.user_credits
  FOR EACH ROW
  EXECUTE FUNCTION public.ensure_tier_consistency();

-- 2. Trigger to log tier state changes for analytics
CREATE OR REPLACE FUNCTION public.log_tier_state_changes()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Log tier changes
  IF OLD.tier IS DISTINCT FROM NEW.tier THEN
    INSERT INTO public.credit_transactions (user_id, credits_used, action_type, action_metadata)
    VALUES (NEW.user_id, 0, 'tier_state_change', 
      jsonb_build_object(
        'old_tier', OLD.tier,
        'new_tier', NEW.tier,
        'old_subscription_status', OLD.subscription_status,
        'new_subscription_status', NEW.subscription_status,
        'changed_at', now()
      ));
  END IF;
  
  -- Log subscription status changes
  IF OLD.subscription_status IS DISTINCT FROM NEW.subscription_status THEN
    INSERT INTO public.credit_transactions (user_id, credits_used, action_type, action_metadata)
    VALUES (NEW.user_id, 0, 'subscription_status_change', 
      jsonb_build_object(
        'old_status', OLD.subscription_status,
        'new_status', NEW.subscription_status,
        'tier', NEW.tier,
        'changed_at', now()
      ));
  END IF;
  
  RETURN NEW;
END;
$$;

-- Attach logging trigger
DROP TRIGGER IF EXISTS log_tier_state_changes_trigger ON public.user_credits;
CREATE TRIGGER log_tier_state_changes_trigger
  AFTER UPDATE ON public.user_credits
  FOR EACH ROW
  EXECUTE FUNCTION public.log_tier_state_changes();