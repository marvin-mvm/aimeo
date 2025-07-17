
-- Enhance the links table for better content storage and indexing
ALTER TABLE public.links 
ADD COLUMN IF NOT EXISTS scraped_metadata JSONB,
ADD COLUMN IF NOT EXISTS scraping_status TEXT DEFAULT 'pending' CHECK (scraping_status IN ('pending', 'processing', 'completed', 'failed')),
ADD COLUMN IF NOT EXISTS error_message TEXT,
ADD COLUMN IF NOT EXISTS content_summary TEXT;

-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_links_profile_id ON public.links(profile_id);
CREATE INDEX IF NOT EXISTS idx_links_scraping_status ON public.links(scraping_status);
CREATE INDEX IF NOT EXISTS idx_links_scraped_at ON public.links(scraped_at);

-- Add a trigger to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_links_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_links_updated_at_trigger ON public.links;
CREATE TRIGGER update_links_updated_at_trigger
  BEFORE UPDATE ON public.links
  FOR EACH ROW EXECUTE FUNCTION update_links_updated_at();
