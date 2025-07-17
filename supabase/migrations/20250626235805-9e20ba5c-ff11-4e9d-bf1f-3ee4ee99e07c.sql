
-- First, let's see what the current check constraint allows
-- Then update it to include 'code_generated' status

-- Drop the existing check constraint
ALTER TABLE social_links DROP CONSTRAINT IF EXISTS verification_status_check;

-- Add a new check constraint that includes all the statuses we need
ALTER TABLE social_links ADD CONSTRAINT verification_status_check 
CHECK (verification_status IN ('unverified', 'code_generated', 'pending', 'verified', 'failed'));
