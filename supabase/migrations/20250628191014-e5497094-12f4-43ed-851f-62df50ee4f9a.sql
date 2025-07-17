
-- Add new columns to the content_analysis JSONB field structure
-- We'll also add a dedicated table for better querying of products, services, and brands

-- Create a table for extracted e-commerce data for better searchability
CREATE TABLE public.ecommerce_data (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  link_id UUID REFERENCES public.links(id) ON DELETE CASCADE,
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  products TEXT[],
  services TEXT[],
  brands TEXT[],
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add indexes for better search performance
CREATE INDEX idx_ecommerce_data_profile_id ON public.ecommerce_data(profile_id);
CREATE INDEX idx_ecommerce_data_link_id ON public.ecommerce_data(link_id);
CREATE INDEX idx_ecommerce_data_products ON public.ecommerce_data USING GIN(products);
CREATE INDEX idx_ecommerce_data_services ON public.ecommerce_data USING GIN(services);
CREATE INDEX idx_ecommerce_data_brands ON public.ecommerce_data USING GIN(brands);

-- Enable RLS for the ecommerce_data table
ALTER TABLE public.ecommerce_data ENABLE ROW LEVEL SECURITY;

-- Create policy to allow public read access (for AI search)
CREATE POLICY "Allow public read access to ecommerce data" 
  ON public.ecommerce_data 
  FOR SELECT 
  TO public
  USING (true);

-- Create policy for authenticated users to manage their own data
CREATE POLICY "Users can manage their own ecommerce data" 
  ON public.ecommerce_data 
  FOR ALL 
  TO authenticated
  USING (profile_id IN (
    SELECT id FROM public.profiles WHERE user_id = auth.uid()
  ));

-- Add trigger to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_ecommerce_data_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_ecommerce_data_updated_at_trigger
  BEFORE UPDATE ON public.ecommerce_data
  FOR EACH ROW EXECUTE FUNCTION update_ecommerce_data_updated_at();
