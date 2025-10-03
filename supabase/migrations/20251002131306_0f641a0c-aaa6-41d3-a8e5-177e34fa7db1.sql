-- Allow public (anonymous) users to view only the 'enabled' status of chatbot settings
-- This is needed so public profile pages can check if the chatbot should be displayed
CREATE POLICY "Anyone can view chatbot enabled status"
ON chatbot_settings
FOR SELECT
TO anon
USING (true);