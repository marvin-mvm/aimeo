-- Add tier-specific feature flags for image generation
INSERT INTO public.feature_flags (flag_key, flag_name, description, is_enabled)
VALUES 
  ('image_generation_free_enabled', 'Image Generation - Free Tier', 'Enable/disable image generation for Free tier users', true),
  ('image_generation_starter_enabled', 'Image Generation - Starter Tier', 'Enable/disable image generation for Starter tier users', true);