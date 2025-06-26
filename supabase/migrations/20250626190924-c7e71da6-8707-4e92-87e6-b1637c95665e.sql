
-- Add verification columns to social_links table
ALTER TABLE public.social_links 
ADD COLUMN verification_status text DEFAULT 'unverified',
ADD COLUMN verification_code text,
ADD COLUMN verification_date timestamp with time zone;

-- Add check constraint for verification_status
ALTER TABLE public.social_links 
ADD CONSTRAINT verification_status_check 
CHECK (verification_status IN ('unverified', 'pending', 'verified', 'failed'));

-- Create index for better performance on verification queries
CREATE INDEX idx_social_links_verification_status ON public.social_links(verification_status);
CREATE INDEX idx_social_links_verification_code ON public.social_links(verification_code) WHERE verification_code IS NOT NULL;
