-- Drop the existing function with the wrong signature
DROP FUNCTION IF EXISTS generate_profile_slug(text, text);

-- Create the function with the correct signature that matches what the system expects
CREATE OR REPLACE FUNCTION generate_profile_slug(
    p_name text, 
    p_id text
)
RETURNS text
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN lower(
    regexp_replace(
      trim(p_name), 
      '[^a-z0-9]+', 
      '-', 
      'g'
    ) || '-' || substring(p_id from length(p_id)-3)
  );
END;
$$;