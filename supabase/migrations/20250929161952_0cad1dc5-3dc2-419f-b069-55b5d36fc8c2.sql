-- Create a test table to verify staging database configuration
CREATE TABLE public.staging_only_test (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  test_message TEXT NOT NULL DEFAULT 'This should ONLY appear in staging database!',
  database_target TEXT NOT NULL DEFAULT 'staging-zxozpvlwwnjxjvjyicui'
);

-- Enable RLS for security
ALTER TABLE public.staging_only_test ENABLE ROW LEVEL SECURITY;

-- Create policy to allow anyone to view this test data
CREATE POLICY "Anyone can view staging only test data" 
ON public.staging_only_test 
FOR SELECT 
USING (true);