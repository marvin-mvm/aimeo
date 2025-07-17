
-- Remove the products, services, and brands columns from the links table
ALTER TABLE public.links 
DROP COLUMN IF EXISTS products,
DROP COLUMN IF EXISTS services,
DROP COLUMN IF EXISTS brands;

-- Drop the indexes that were created for these columns
DROP INDEX IF EXISTS idx_links_products;
DROP INDEX IF EXISTS idx_links_services;
DROP INDEX IF EXISTS idx_links_brands;
