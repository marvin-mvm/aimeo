-- Test table test100 for staging-db isolation verification
-- This should ONLY appear in staging-db (zxozpvlwwnjxjvjyicui)

CREATE TABLE IF NOT EXISTS public.test100 (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_message TEXT NOT NULL DEFAULT 'test100 exists only in staging-db!',
  database_target TEXT NOT NULL DEFAULT 'staging-zxozpvlwwnjxjvjyicui',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.test100 ENABLE ROW LEVEL SECURITY;

-- Allow anyone to view
CREATE POLICY "Anyone can view test100 data"
ON public.test100
FOR SELECT
USING (true);