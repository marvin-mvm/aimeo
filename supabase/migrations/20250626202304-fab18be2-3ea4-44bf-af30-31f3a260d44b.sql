
-- Fix RLS policy for verification_history table to allow edge function logging
DROP POLICY IF EXISTS "Users can view their own verification history" ON verification_history;

CREATE POLICY "Users can view their own verification history" 
  ON verification_history 
  FOR SELECT 
  USING (
    social_link_id IN (
      SELECT id FROM social_links 
      WHERE profile_id IN (
        SELECT id FROM profiles WHERE user_id = auth.uid()
      )
    )
  );

-- Add policy to allow inserting verification history (needed for edge function)
CREATE POLICY "Allow inserting verification history" 
  ON verification_history 
  FOR INSERT 
  WITH CHECK (
    social_link_id IN (
      SELECT id FROM social_links 
      WHERE profile_id IN (
        SELECT id FROM profiles WHERE user_id = auth.uid()
      )
    )
  );

-- Add index to improve rate limiting query performance
CREATE INDEX IF NOT EXISTS idx_social_links_verification_attempts ON social_links(id, verification_attempts, last_attempt_at);
