-- Update default rate_limit_per_hour from 20 to 100 for new chatbot settings
ALTER TABLE chatbot_settings ALTER COLUMN rate_limit_per_hour SET DEFAULT 100;

-- Update existing settings with default rate limit to the new default
UPDATE chatbot_settings 
SET rate_limit_per_hour = 100 
WHERE rate_limit_per_hour = 20;