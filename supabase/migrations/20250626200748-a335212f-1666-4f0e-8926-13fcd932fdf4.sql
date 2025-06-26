
-- Add rate limiting and expiration columns to social_links table
ALTER TABLE social_links 
ADD COLUMN IF NOT EXISTS verification_attempts INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_attempt_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS code_expires_at TIMESTAMP WITH TIME ZONE;

-- Add verification history table for better tracking
CREATE TABLE IF NOT EXISTS verification_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  social_link_id UUID REFERENCES social_links(id) ON DELETE CASCADE,
  verification_code TEXT NOT NULL,
  attempt_status TEXT NOT NULL, -- 'pending', 'success', 'failed', 'expired'
  error_message TEXT,
  scraped_name TEXT,
  scraped_location TEXT,
  profile_name_match BOOLEAN,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on verification_history
ALTER TABLE verification_history ENABLE ROW LEVEL SECURITY;

-- Create policy for verification_history (users can only see their own history)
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

-- Add index for better performance
CREATE INDEX IF NOT EXISTS idx_verification_history_social_link_id ON verification_history(social_link_id);
CREATE INDEX IF NOT EXISTS idx_social_links_last_attempt ON social_links(last_attempt_at);
