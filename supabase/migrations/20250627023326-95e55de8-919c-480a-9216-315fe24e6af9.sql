
-- Remove the birthday column and add age column
ALTER TABLE profiles DROP COLUMN IF EXISTS birthday;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS age integer;

-- Also remove work_description column since it's not being used
ALTER TABLE profiles DROP COLUMN IF EXISTS work_description;
