-- Create a test table to verify staging database connection
CREATE TABLE public.staging_test (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  test_message TEXT NOT NULL DEFAULT 'Staging database connection successful!',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Insert a test record
INSERT INTO public.staging_test (test_message) 
VALUES ('Test table created successfully from Lovable');

-- Enable RLS for security
ALTER TABLE public.staging_test ENABLE ROW LEVEL SECURITY;

-- Create a policy to allow anyone to read the test data
CREATE POLICY "Anyone can view staging test data" 
ON public.staging_test 
FOR SELECT 
USING (true);