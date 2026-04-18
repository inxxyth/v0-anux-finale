-- Create student_intelligence_profiles table
-- This table stores the AI's knowledge about each student for personalized tutoring

CREATE TABLE IF NOT EXISTS student_intelligence_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- From onboarding (copied for quick access)
  curriculum TEXT,
  grade TEXT,
  learning_styles TEXT[] DEFAULT '{}',
  focus_span INTEGER DEFAULT 3,
  challenge_pref INTEGER DEFAULT 3,
  
  -- Dynamically updated fields
  weak_topics JSONB DEFAULT '{}',
  strong_topics JSONB DEFAULT '{}',
  recently_studied TEXT[] DEFAULT '{}',
  
  -- Study patterns
  avg_session_duration_mins INTEGER DEFAULT 0,
  preferred_study_time TEXT,
  avg_score_by_subject JSONB DEFAULT '{}',
  
  -- Learning patterns
  struggle_patterns JSONB DEFAULT '{}',
  
  -- AI conversation context
  conversation_summary TEXT,
  
  -- Topic tracking
  topics_mastered TEXT[] DEFAULT '{}',
  topics_in_progress TEXT[] DEFAULT '{}',
  topics_not_started TEXT[] DEFAULT '{}',
  
  -- Session stats
  last_ai_session_topic TEXT,
  total_ai_sessions INTEGER DEFAULT 0,
  total_study_hours NUMERIC DEFAULT 0
);

-- Enable RLS
ALTER TABLE student_intelligence_profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own intelligence profile"
  ON student_intelligence_profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own intelligence profile"
  ON student_intelligence_profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own intelligence profile"
  ON student_intelligence_profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own intelligence profile"
  ON student_intelligence_profiles FOR DELETE
  USING (auth.uid() = user_id);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_student_intelligence_user_id 
  ON student_intelligence_profiles(user_id);

-- Create ai_conversations table to track conversation sessions
CREATE TABLE IF NOT EXISTS ai_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT,
  subject TEXT,
  topic TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own conversations"
  ON ai_conversations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own conversations"
  ON ai_conversations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own conversations"
  ON ai_conversations FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own conversations"
  ON ai_conversations FOR DELETE
  USING (auth.uid() = user_id);

-- Create ai_messages table for conversation history
CREATE TABLE IF NOT EXISTS ai_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES ai_conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE ai_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own messages"
  ON ai_messages FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own messages"
  ON ai_messages FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own messages"
  ON ai_messages FOR DELETE
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_ai_messages_conversation_id 
  ON ai_messages(conversation_id);

CREATE INDEX IF NOT EXISTS idx_ai_conversations_user_id 
  ON ai_conversations(user_id);

-- Create study_sessions table for tracking study time
CREATE TABLE IF NOT EXISTS study_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ended_at TIMESTAMP WITH TIME ZONE,
  duration_mins INTEGER,
  subject TEXT,
  topic TEXT,
  session_type TEXT DEFAULT 'ai_tutor'
);

ALTER TABLE study_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own study sessions"
  ON study_sessions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own study sessions"
  ON study_sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own study sessions"
  ON study_sessions FOR UPDATE
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_study_sessions_user_id 
  ON study_sessions(user_id);

-- Function to auto-create intelligence profile on user creation
CREATE OR REPLACE FUNCTION public.handle_new_user_intelligence()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.student_intelligence_profiles (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- Trigger to create intelligence profile when user signs up
DROP TRIGGER IF EXISTS on_auth_user_created_intelligence ON auth.users;
CREATE TRIGGER on_auth_user_created_intelligence
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user_intelligence();

-- Function to sync onboarding data to intelligence profile
CREATE OR REPLACE FUNCTION public.sync_profile_to_intelligence()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.student_intelligence_profiles (
    user_id, curriculum, grade, learning_styles, focus_span, challenge_pref
  )
  VALUES (
    NEW.id,
    NEW.curriculum,
    NEW.grade,
    NEW.learning_styles,
    NEW.focus_span,
    NEW.challenge_pref
  )
  ON CONFLICT (user_id) DO UPDATE SET
    curriculum = EXCLUDED.curriculum,
    grade = EXCLUDED.grade,
    learning_styles = EXCLUDED.learning_styles,
    focus_span = EXCLUDED.focus_span,
    challenge_pref = EXCLUDED.challenge_pref,
    updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Trigger to sync profile updates to intelligence
DROP TRIGGER IF EXISTS on_profile_updated_sync_intelligence ON public.profiles;
CREATE TRIGGER on_profile_updated_sync_intelligence
  AFTER INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  WHEN (NEW.onboarding_completed = true)
  EXECUTE FUNCTION public.sync_profile_to_intelligence();
