-- 009_add_onboarding_metadata.sql
-- Add JSONB column for flexible onboarding data storage

-- Add onboarding_metadata column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS onboarding_metadata JSONB DEFAULT NULL;

-- Create index for querying onboarding metadata
CREATE INDEX IF NOT EXISTS idx_profiles_onboarding_metadata 
ON public.profiles USING GIN (onboarding_metadata);

-- Add comment explaining the column
COMMENT ON COLUMN public.profiles.onboarding_metadata IS 
'Stores flexible onboarding data for both students and teachers in JSONB format. Examples:
- Students: curriculum, grade, learning_styles, fav_subjects, weak_subjects
- Teachers: institution, subjects_taught, grades_taught, teaching_experience';

-- Verify the column was added
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'profiles' AND column_name = 'onboarding_metadata';
