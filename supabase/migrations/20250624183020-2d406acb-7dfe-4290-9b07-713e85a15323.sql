
-- Drop the existing public_profiles view completely
DROP VIEW IF EXISTS public.public_profiles;

-- Recreate the view with explicit SECURITY INVOKER setting
CREATE VIEW public.public_profiles 
WITH (security_invoker = on) AS
SELECT 
  p.id,
  p.name,
  p.surname,
  p.nickname,
  p.bio,
  p.work_description,
  p.country,
  p.birthday,
  p.points,
  p.ai_summary,
  p.created_at,
  COALESCE(proj_count.project_count, 0) as project_count,
  COALESCE(social_count.social_links_count, 0) as social_links_count
FROM profiles p
LEFT JOIN (
  SELECT profile_id, COUNT(*) as project_count
  FROM projects
  GROUP BY profile_id
) proj_count ON p.id = proj_count.profile_id
LEFT JOIN (
  SELECT profile_id, COUNT(*) as social_links_count
  FROM social_links
  GROUP BY profile_id
) social_count ON p.id = social_count.profile_id
WHERE p.points > 0;
