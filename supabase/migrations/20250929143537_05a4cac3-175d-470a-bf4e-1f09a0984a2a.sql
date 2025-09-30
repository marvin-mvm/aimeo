-- Create a second test table specifically for staging verification
CREATE TABLE public.staging_only_test_2 (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  test_message TEXT NOT NULL DEFAULT 'This should ONLY appear in staging database!',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  database_target TEXT NOT NULL DEFAULT 'staging-zxozpvlwwnjxjvjyicui'
);

-- Insert a test record with timestamp
INSERT INTO public.staging_only_test_2 (test_message, database_target) 
VALUES ('Second test - created at ' || now()::text, 'staging-zxozpvlwwnjxjvjyicui-only');

-- Enable RLS for security
ALTER TABLE public.staging_only_test_2 ENABLE ROW LEVEL SECURITY;

-- Create a policy to allow anyone to read the test data
CREATE POLICY "Anyone can view staging only test data" 
ON public.staging_only_test_2 
FOR SELECT 
USING (true);