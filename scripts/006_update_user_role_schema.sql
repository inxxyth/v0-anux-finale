-- Phase 1: Update user role schema for dual-role classroom system
-- Convert existing user_role to proper ENUM and add role tracking

-- First, create the ENUM type for user roles
DO $$ BEGIN
    CREATE TYPE user_role_enum AS ENUM ('student', 'teacher');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Update the existing user_role column to use the new ENUM
ALTER TABLE public.profiles 
    DROP COLUMN IF EXISTS user_role;

ALTER TABLE public.profiles 
    ADD COLUMN user_role user_role_enum DEFAULT 'student' NOT NULL;

-- Add role_selected boolean field to track if user has completed role selection
ALTER TABLE public.profiles 
    ADD COLUMN IF NOT EXISTS role_selected BOOLEAN DEFAULT FALSE;

-- Add updated_at timestamp if not exists (for tracking role changes)
ALTER TABLE public.profiles 
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Create trigger to update updated_at on profile changes
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_profiles_user_role ON public.profiles(user_role);
CREATE INDEX IF NOT EXISTS idx_profiles_role_selected ON public.profiles(role_selected);

-- Update existing records to set role_selected = TRUE for users who already have profiles
-- This assumes existing users are students (they can change role later)
UPDATE public.profiles 
SET role_selected = TRUE 
WHERE role_selected = FALSE AND user_role = 'student';
