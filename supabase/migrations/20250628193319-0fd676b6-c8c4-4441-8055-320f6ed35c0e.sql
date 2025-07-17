
-- Remove the ecommerce_data table and add columns directly to links table
DROP TABLE IF EXISTS public.ecommerce_data;

-- Add new columns to the links table for e-commerce data
ALTER TABLE public.links 
ADD COLUMN products TEXT[],
ADD COLUMN services TEXT[],
ADD COLUMN brands TEXT[];

-- Create indexes for better search performance on the new columns
CREATE INDEX IF NOT EXISTS idx_links_products ON public.links USING GIN(products);
CREATE INDEX IF NOT EXISTS idx_links_services ON public.links USING GIN(services);
CREATE INDEX IF NOT EXISTS idx_links_brands ON public.links USING GIN(brands);
