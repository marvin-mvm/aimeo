-- Add contact_link field to offers table
ALTER TABLE public.offers 
ADD COLUMN contact_link TEXT;

-- Add contact_link field to asks table  
ALTER TABLE public.asks 
ADD COLUMN contact_link TEXT;