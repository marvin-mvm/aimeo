
-- Drop and recreate the public_profiles view to fix the counting issue
DROP VIEW IF EXISTS public.public_profiles;

-- Create the view with proper joins and counting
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
  COALESCE(project_counts.count, 0) as project_count,
  COALESCE(social_counts.count, 0) as social_links_count
FROM profiles p
LEFT JOIN (
  SELECT 
    profile_id, 
    COUNT(*) as count
  FROM projects 
  GROUP BY profile_id
) project_counts ON p.id = project_counts.profile_id
LEFT JOIN (
  SELECT 
    profile_id, 
    COUNT(*) as count
  FROM social_links 
  GROUP BY profile_id
) social_counts ON p.id = social_counts.profile_id
WHERE p.points > 0;
