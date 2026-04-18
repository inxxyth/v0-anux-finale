-- Optional profile fields used by OAuth / command palette flows
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS user_role TEXT DEFAULT 'student';
