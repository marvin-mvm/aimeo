-- Verification test for staging-db isolation after disabling GitHub auto-deploy
-- This should ONLY appear in staging database (zxozpvlwwnjxjvjyicui)
-- and NOT in main/production database (yzhxhvwrltcqzjhodwzv)

CREATE TABLE IF NOT EXISTS public.staging_verification_test (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_message TEXT NOT NULL DEFAULT 'GitHub auto-deploy is disabled - this is staging only!',
  database_target TEXT NOT NULL DEFAULT 'staging-zxozpvlwwnjxjvjyicui',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  test_timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.staging_verification_test ENABLE ROW LEVEL SECURITY;

-- Allow anyone to view (for testing purposes)
CREATE POLICY "Anyone can view staging verification test data"
ON public.staging_verification_test
FOR SELECT
USING (true);