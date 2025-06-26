
-- Drop the existing public_profiles view
DROP VIEW IF EXISTS public.public_profiles;

-- Recreate the public profile view with security_invoker = on
CREATE OR REPLACE VIEW public.public_profiles 
WITH (security_invoker = on) AS
SELECT 
  p.id,
  p.name,
  p.surname,
  p.nickname,
  p.birthday,
  p.country,
  p.work_description,
  p.bio,
  p.points,
  p.ai_summary,
  p.created_at,
  (SELECT COUNT(*) FROM projects WHERE profile_id = p.id) as project_count,
  (SELECT COUNT(*) FROM social_links WHERE profile_id = p.id) as social_links_count
FROM profiles p;
