-- Add foreign key constraints for offers and asks tables
ALTER TABLE public.offers 
ADD CONSTRAINT offers_profile_id_fkey 
FOREIGN KEY (profile_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE public.asks 
ADD CONSTRAINT asks_profile_id_fkey 
FOREIGN KEY (profile_id) REFERENCES public.profiles(id) ON DELETE CASCADE;