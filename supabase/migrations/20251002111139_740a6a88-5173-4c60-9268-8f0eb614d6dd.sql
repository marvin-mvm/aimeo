-- Phase 2: Refactor Chatbot Credit Allocation System (FIXED)
-- Drop and recreate functions to change return types

-- ============================================
-- STEP 1: Add Column Comments
-- ============================================

COMMENT ON COLUMN public.chatbot_credit_allocation.allocated_credits 
IS 'Total credits allocated to chatbot (fresh allocation, resets on reallocation)';

COMMENT ON COLUMN public.chatbot_credit_allocation.allocation_consumed 
IS 'Credits consumed from current allocation (resets to 0 on reallocation)';

COMMENT ON COLUMN public.chatbot_credit_allocation.consumed_credits 
IS 'DEPRECATED: Legacy cumulative monthly counter, use chatbot_usage_analytics instead';

-- ============================================
-- STEP 2: Create Analytics Table
-- ============================================

CREATE TABLE IF NOT EXISTS public.chatbot_usage_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  month_year TEXT NOT NULL,
  total_consumed INTEGER NOT NULL DEFAULT 0,
  total_visitor_messages INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  UNIQUE(user_id, month_year)
);

CREATE INDEX IF NOT EXISTS idx_chatbot_analytics_user_month 
ON public.chatbot_usage_analytics(user_id, month_year);

ALTER TABLE public.chatbot_usage_analytics ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own analytics" ON public.chatbot_usage_analytics;
CREATE POLICY "Users can view their own analytics"
  ON public.chatbot_usage_analytics FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Service role can manage analytics" ON public.chatbot_usage_analytics;
CREATE POLICY "Service role can manage analytics"
  ON public.chatbot_usage_analytics FOR ALL
  USING (current_setting('role') = 'service_role');

DROP TRIGGER IF EXISTS update_chatbot_analytics_updated_at ON public.chatbot_usage_analytics;
CREATE TRIGGER update_chatbot_analytics_updated_at
  BEFORE UPDATE ON public.chatbot_usage_analytics
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- STEP 3: Create Atomic Allocation Function (NEW)
-- ============================================

CREATE OR REPLACE FUNCTION public.allocate_chatbot_credits(
  p_user_id UUID,
  p_new_allocation INTEGER
)
RETURNS TABLE(
  success BOOLEAN,
  new_allocated INTEGER,
  new_remaining INTEGER,
  main_balance_after INTEGER,
  error_message TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_current_allocated INTEGER;
  v_current_consumed INTEGER;
  v_current_remaining INTEGER;
  v_credit_diff INTEGER;
  v_main_balance INTEGER;
  v_max_allowed INTEGER;
  v_new_base_credits INTEGER;
  v_new_additional_credits INTEGER;
BEGIN
  SELECT 
    ca.allocated_credits,
    ca.allocation_consumed,
    (ca.allocated_credits - ca.allocation_consumed),
    (uc.base_credits_remaining + uc.additional_credits_remaining),
    uc.base_credits_remaining,
    uc.additional_credits_remaining
  INTO 
    v_current_allocated,
    v_current_consumed,
    v_current_remaining,
    v_main_balance,
    v_new_base_credits,
    v_new_additional_credits
  FROM chatbot_credit_allocation ca
  JOIN user_credits uc ON uc.user_id = ca.user_id
  WHERE ca.user_id = p_user_id
  FOR UPDATE;

  v_credit_diff := p_new_allocation - v_current_remaining;
  v_max_allowed := FLOOR(v_main_balance * 0.9);

  IF v_credit_diff > v_main_balance THEN
    RETURN QUERY SELECT 
      FALSE, 
      0, 
      0, 
      v_main_balance, 
      format('Insufficient credits: you have %s credits available, need %s more', v_main_balance, v_credit_diff);
    RETURN;
  END IF;

  IF p_new_allocation > v_max_allowed THEN
    RETURN QUERY SELECT 
      FALSE, 
      0, 
      0, 
      v_main_balance,
      format('Safety limit exceeded: maximum %s credits allowed (90%% of %s total)', v_max_allowed, v_main_balance);
    RETURN;
  END IF;

  IF v_credit_diff != 0 THEN
    IF v_credit_diff > 0 THEN
      IF v_new_additional_credits >= v_credit_diff THEN
        v_new_additional_credits := v_new_additional_credits - v_credit_diff;
      ELSE
        v_new_base_credits := v_new_base_credits - (v_credit_diff - v_new_additional_credits);
        v_new_additional_credits := 0;
      END IF;
    ELSE
      v_new_base_credits := v_new_base_credits + ABS(v_credit_diff);
    END IF;

    UPDATE user_credits
    SET
      base_credits_remaining = v_new_base_credits,
      additional_credits_remaining = v_new_additional_credits,
      credits_remaining = v_new_base_credits + v_new_additional_credits,
      updated_at = now()
    WHERE user_id = p_user_id;

    INSERT INTO credit_transactions (user_id, credits_used, action_type, action_metadata)
    VALUES (
      p_user_id, 
      GREATEST(v_credit_diff, 0), 
      'personal_chatbot',
      jsonb_build_object(
        'operation', 'allocation_change',
        'old_allocation', v_current_allocated,
        'new_allocation', p_new_allocation,
        'credit_difference', v_credit_diff,
        'main_balance_before', v_main_balance,
        'main_balance_after', v_new_base_credits + v_new_additional_credits
      )
    );
  END IF;

  UPDATE chatbot_credit_allocation
  SET
    allocated_credits = p_new_allocation,
    allocation_consumed = 0,
    updated_at = now()
  WHERE user_id = p_user_id;

  RETURN QUERY SELECT 
    TRUE,
    p_new_allocation,
    p_new_allocation,
    (v_new_base_credits + v_new_additional_credits),
    ''::TEXT;
END;
$$;

-- ============================================
-- STEP 4: Drop and Recreate Consume Function with New Return Type
-- ============================================

DROP FUNCTION IF EXISTS public.consume_chatbot_credits(UUID, INTEGER);

CREATE FUNCTION public.consume_chatbot_credits(
  p_user_id UUID,
  p_credits_to_consume INTEGER
)
RETURNS TABLE(
  success BOOLEAN,
  remaining INTEGER,
  error_message TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_allocated INTEGER;
  v_consumed INTEGER;
  v_remaining INTEGER;
  v_month_year TEXT;
BEGIN
  SELECT allocated_credits, allocation_consumed
  INTO v_allocated, v_consumed
  FROM chatbot_credit_allocation
  WHERE user_id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN QUERY SELECT FALSE, 0, 'No allocation found'::TEXT;
    RETURN;
  END IF;

  IF EXISTS (
    SELECT 1 FROM chatbot_credit_allocation
    WHERE user_id = p_user_id AND reset_date <= CURRENT_DATE
  ) THEN
    UPDATE chatbot_credit_allocation
    SET
      allocation_consumed = 0,
      reset_date = CURRENT_DATE + INTERVAL '1 month',
      updated_at = now()
    WHERE user_id = p_user_id;

    v_consumed := 0;
  END IF;

  v_remaining := v_allocated - v_consumed;

  IF v_remaining < p_credits_to_consume THEN
    RETURN QUERY SELECT FALSE, v_remaining, 'Insufficient allocated credits'::TEXT;
    RETURN;
  END IF;

  UPDATE chatbot_credit_allocation
  SET
    allocation_consumed = allocation_consumed + p_credits_to_consume,
    consumed_credits = consumed_credits + p_credits_to_consume,
    updated_at = now()
  WHERE user_id = p_user_id;

  v_month_year := to_char(CURRENT_DATE, 'YYYY-MM');

  INSERT INTO chatbot_usage_analytics (user_id, month_year, total_consumed, total_visitor_messages)
  VALUES (p_user_id, v_month_year, p_credits_to_consume, 1)
  ON CONFLICT (user_id, month_year)
  DO UPDATE SET
    total_consumed = chatbot_usage_analytics.total_consumed + p_credits_to_consume,
    total_visitor_messages = chatbot_usage_analytics.total_visitor_messages + 1,
    updated_at = now();

  INSERT INTO credit_transactions (user_id, credits_used, action_type, action_metadata)
  VALUES (
    p_user_id, 
    p_credits_to_consume, 
    'personal_chatbot',
    jsonb_build_object(
      'operation', 'chatbot_usage',
      'remaining_after', v_remaining - p_credits_to_consume,
      'month', v_month_year
    )
  );

  RETURN QUERY SELECT TRUE, (v_remaining - p_credits_to_consume), ''::TEXT;
END;
$$;