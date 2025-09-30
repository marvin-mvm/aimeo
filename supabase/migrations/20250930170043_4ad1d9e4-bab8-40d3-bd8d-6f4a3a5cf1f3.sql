-- Create feature flags table
CREATE TABLE IF NOT EXISTS public.feature_flags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  flag_key text UNIQUE NOT NULL,
  flag_name text NOT NULL,
  description text,
  is_enabled boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;

-- Anyone can read feature flags (they need to check if features are enabled)
CREATE POLICY "Anyone can view feature flags"
  ON public.feature_flags
  FOR SELECT
  USING (true);

-- Only authenticated users can update (we'll add admin check in app layer)
CREATE POLICY "Authenticated users can update feature flags"
  ON public.feature_flags
  FOR UPDATE
  USING (auth.uid() IS NOT NULL);

-- Seed with current premium features
INSERT INTO public.feature_flags (flag_key, flag_name, description, is_enabled) VALUES
  ('ai_search', 'AI Search', 'Enable AI-powered search functionality', true),
  ('chatbot_credits', 'Chatbot Credits', 'Enable personal chatbot credit system', true),
  ('ai_summaries', 'AI Summaries', 'Enable AI-generated profile summaries', true),
  ('link_analysis', 'Link Analysis', 'Enable automatic link content analysis', true),
  ('social_verification', 'Social Verification', 'Enable social media link verification', true),
  ('tier_restrictions', 'Tier Restrictions', 'Enable tier-based feature restrictions', true)
ON CONFLICT (flag_key) DO NOTHING;

-- Create updated_at trigger
CREATE TRIGGER update_feature_flags_updated_at
  BEFORE UPDATE ON public.feature_flags
  FOR EACH ROW
  EXECUTE FUNCTION public.update_links_updated_at();