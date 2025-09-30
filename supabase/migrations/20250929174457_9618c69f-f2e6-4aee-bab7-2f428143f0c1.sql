-- Test table to verify staging-db isolation
-- This should ONLY appear in staging database (zxozpvlwwnjxjvjyicui)
-- and NOT in main database (yzhxhvwrltcqzjhodwzv)

CREATE TABLE IF NOT EXISTS public.staging_isolation_test (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_message TEXT NOT NULL DEFAULT 'This table exists ONLY in staging-db!',
  database_target TEXT NOT NULL DEFAULT 'staging-zxozpvlwwnjxjvjyicui',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.staging_isolation_test ENABLE ROW LEVEL SECURITY;

-- Allow anyone to view (for testing purposes)
CREATE POLICY "Anyone can view staging isolation test data"
ON public.staging_isolation_test
FOR SELECT
USING (true);