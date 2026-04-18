-- Intelligence Brain row per student (optional; adjust to match your existing migration)
CREATE TABLE IF NOT EXISTS public.student_intelligence_profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  current_context TEXT,
  learning_style TEXT,
  mastery_percent NUMERIC,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.student_intelligence_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "student_intelligence_select_own" ON public.student_intelligence_profiles;
CREATE POLICY "student_intelligence_select_own" ON public.student_intelligence_profiles FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "student_intelligence_insert_own" ON public.student_intelligence_profiles;
CREATE POLICY "student_intelligence_insert_own" ON public.student_intelligence_profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "student_intelligence_update_own" ON public.student_intelligence_profiles;
CREATE POLICY "student_intelligence_update_own" ON public.student_intelligence_profiles FOR UPDATE USING (auth.uid() = user_id);
