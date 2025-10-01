
-- Delete ALL duplicate tier_upgrade records, keeping only the earliest one per user per subscription
-- This fixes the billing history to show only the original payment, not erroneous duplicates
WITH ranked_upgrades AS (
  SELECT 
    id,
    user_id,
    action_metadata->>'subscription_id' as sub_id,
    created_at,
    ROW_NUMBER() OVER (
      PARTITION BY user_id, action_metadata->>'subscription_id' 
      ORDER BY created_at ASC
    ) as row_num
  FROM public.credit_transactions
  WHERE action_type = 'tier_upgrade'
    AND action_metadata->>'subscription_id' IS NOT NULL
)
DELETE FROM public.credit_transactions
WHERE id IN (
  SELECT id FROM ranked_upgrades WHERE row_num > 1
);

-- Create unique index to prevent future duplicate tier_upgrades
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_tier_upgrade_per_subscription 
ON public.credit_transactions (user_id, (action_metadata->>'subscription_id'))
WHERE action_type = 'tier_upgrade';
