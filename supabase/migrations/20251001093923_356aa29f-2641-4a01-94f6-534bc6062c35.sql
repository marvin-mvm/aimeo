
-- Create a function to detect rapid credit consumption patterns
-- This can be called periodically to monitor for the bug
CREATE OR REPLACE FUNCTION detect_rapid_credit_consumption(
  lookback_minutes integer DEFAULT 60
)
RETURNS TABLE(
  user_id uuid,
  transactions_count bigint,
  credits_consumed bigint,
  time_span_seconds numeric,
  transactions_per_second numeric,
  first_transaction timestamptz,
  last_transaction timestamptz,
  tier text,
  subscription_status text
) 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  RETURN QUERY
  WITH user_consumption AS (
    SELECT 
      ct.user_id,
      COUNT(*) as tx_count,
      SUM(ct.credits_used) as total_credits,
      MIN(ct.created_at) as first_tx,
      MAX(ct.created_at) as last_tx,
      EXTRACT(EPOCH FROM (MAX(ct.created_at) - MIN(ct.created_at))) as seconds
    FROM credit_transactions ct
    WHERE ct.created_at > now() - (lookback_minutes || ' minutes')::interval
      AND ct.action_type IN ('search', 'ai_summary', 'ai_persona')
    GROUP BY ct.user_id
    HAVING COUNT(*) > 10  -- Flag users with more than 10 transactions
  )
  SELECT 
    uc.user_id,
    uc.tx_count,
    uc.total_credits,
    uc.seconds,
    CASE 
      WHEN uc.seconds > 0 THEN uc.tx_count / uc.seconds
      ELSE uc.tx_count
    END as tx_per_second,
    uc.first_tx,
    uc.last_tx,
    ucr.tier,
    COALESCE(ucr.subscription_status, 'inactive')
  FROM user_consumption uc
  LEFT JOIN user_credits ucr ON ucr.user_id = uc.user_id
  WHERE uc.seconds < 60  -- Only flag if activity happened within 60 seconds
  ORDER BY tx_per_second DESC;
END;
$$;

COMMENT ON FUNCTION detect_rapid_credit_consumption IS 'Detects users with unusually rapid credit consumption patterns that may indicate a bug or abuse. Returns users with >10 transactions in <60 seconds within the lookback period.';

-- Create a view for easy monitoring
CREATE OR REPLACE VIEW rapid_consumption_alerts AS
SELECT 
  user_id,
  transactions_count,
  credits_consumed,
  time_span_seconds,
  ROUND(transactions_per_second::numeric, 2) as transactions_per_second,
  first_transaction,
  last_transaction,
  tier,
  subscription_status,
  CASE 
    WHEN transactions_per_second > 10 THEN 'CRITICAL'
    WHEN transactions_per_second > 5 THEN 'HIGH'
    WHEN transactions_per_second > 2 THEN 'MEDIUM'
    ELSE 'LOW'
  END as alert_level
FROM detect_rapid_credit_consumption(120)  -- Look back 2 hours
WHERE transactions_per_second > 1;  -- Only show suspicious activity

COMMENT ON VIEW rapid_consumption_alerts IS 'Real-time view of users with suspicious rapid credit consumption. Check this view regularly to detect bugs or abuse patterns.';
