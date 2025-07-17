
-- Fix RLS policies for social_links table to allow edge function updates
DROP POLICY IF EXISTS "Users can update their own social links" ON social_links;
DROP POLICY IF EXISTS "Users can view their own social links" ON social_links;
DROP POLICY IF EXISTS "Users can insert their own social links" ON social_links;
DROP POLICY IF EXISTS "Users can delete their own social links" ON social_links;

-- Create policies that allow both user access and service role access
CREATE POLICY "Users and service can view social links" 
  ON social_links 
  FOR SELECT 
  USING (
    auth.uid() IS NULL OR -- Allow service role
    profile_id IN (
      SELECT id FROM profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users and service can insert social links" 
  ON social_links 
  FOR INSERT 
  WITH CHECK (
    auth.uid() IS NULL OR -- Allow service role
    profile_id IN (
      SELECT id FROM profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users and service can update social links" 
  ON social_links 
  FOR UPDATE 
  USING (
    auth.uid() IS NULL OR -- Allow service role
    profile_id IN (
      SELECT id FROM profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users and service can delete social links" 
  ON social_links 
  FOR DELETE 
  USING (
    auth.uid() IS NULL OR -- Allow service role
    profile_id IN (
      SELECT id FROM profiles WHERE user_id = auth.uid()
    )
  );

-- Update the verification_history policy to allow service role
DROP POLICY IF EXISTS "Allow service role to insert verification history" ON verification_history;

CREATE POLICY "Allow service role and users to insert verification history" 
  ON verification_history 
  FOR INSERT 
  WITH CHECK (
    auth.uid() IS NULL OR -- Allow service role
    social_link_id IN (
      SELECT id FROM social_links 
      WHERE profile_id IN (
        SELECT id FROM profiles WHERE user_id = auth.uid()
      )
    )
  );
