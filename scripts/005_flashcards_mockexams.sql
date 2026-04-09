-- Flashcard decks
CREATE TABLE IF NOT EXISTS flashcard_decks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  class_id UUID REFERENCES classes(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  subject TEXT,
  card_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Individual flashcards
CREATE TABLE IF NOT EXISTS flashcards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  deck_id UUID NOT NULL REFERENCES flashcard_decks(id) ON DELETE CASCADE,
  front TEXT NOT NULL,
  back TEXT NOT NULL,
  order_index INTEGER DEFAULT 0,
  mastery_level INTEGER DEFAULT 0, -- 0=new, 1=learning, 2=familiar, 3=mastered
  last_reviewed TIMESTAMPTZ,
  next_review TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Mock exams
CREATE TABLE IF NOT EXISTS mock_exams (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  class_id UUID REFERENCES classes(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  subject TEXT,
  difficulty TEXT DEFAULT 'medium',
  duration_minutes INTEGER DEFAULT 60,
  question_types TEXT[] DEFAULT ARRAY['mcq'],
  total_questions INTEGER DEFAULT 10,
  status TEXT DEFAULT 'draft', -- draft, in_progress, completed
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Mock exam questions
CREATE TABLE IF NOT EXISTS mock_exam_questions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  exam_id UUID NOT NULL REFERENCES mock_exams(id) ON DELETE CASCADE,
  question_type TEXT NOT NULL, -- mcq, short_answer, long_answer, meaning
  question TEXT NOT NULL,
  options JSONB, -- for MCQ
  correct_answer TEXT NOT NULL,
  explanation TEXT,
  points INTEGER DEFAULT 1,
  order_index INTEGER DEFAULT 0
);

-- Mock exam attempts
CREATE TABLE IF NOT EXISTS mock_exam_attempts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  exam_id UUID NOT NULL REFERENCES mock_exams(id) ON DELETE CASCADE,
  answers JSONB DEFAULT '{}',
  score INTEGER DEFAULT 0,
  total_points INTEGER DEFAULT 0,
  time_spent_seconds INTEGER DEFAULT 0,
  started_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ
);

-- Study plan sessions (for the calendar-based planner)
CREATE TABLE IF NOT EXISTS study_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  class_id UUID REFERENCES classes(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  date DATE NOT NULL,
  start_time TIME,
  end_time TIME,
  duration_minutes INTEGER DEFAULT 60,
  status TEXT DEFAULT 'scheduled', -- scheduled, completed, skipped
  priority TEXT DEFAULT 'medium',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- AI-generated notes (linked to classes)
CREATE TABLE IF NOT EXISTS ai_notes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  class_id UUID REFERENCES classes(id) ON DELETE SET NULL,
  material_id UUID REFERENCES class_materials(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  source_type TEXT, -- pdf, ppt, text, youtube, class_material
  source_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- RLS Policies
ALTER TABLE flashcard_decks ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcards ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_exam_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_exam_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_notes ENABLE ROW LEVEL SECURITY;

-- Flashcard decks policies
CREATE POLICY "Users can manage own flashcard decks" ON flashcard_decks FOR ALL USING (auth.uid() = user_id);

-- Flashcards policies (via deck ownership)
CREATE POLICY "Users can manage own flashcards" ON flashcards FOR ALL USING (
  deck_id IN (SELECT id FROM flashcard_decks WHERE user_id = auth.uid())
);

-- Mock exams policies
CREATE POLICY "Users can manage own mock exams" ON mock_exams FOR ALL USING (auth.uid() = user_id);

-- Mock exam questions policies
CREATE POLICY "Users can manage own exam questions" ON mock_exam_questions FOR ALL USING (
  exam_id IN (SELECT id FROM mock_exams WHERE user_id = auth.uid())
);

-- Mock exam attempts policies
CREATE POLICY "Users can manage own exam attempts" ON mock_exam_attempts FOR ALL USING (auth.uid() = user_id);

-- Study sessions policies
CREATE POLICY "Users can manage own study sessions" ON study_sessions FOR ALL USING (auth.uid() = user_id);

-- AI notes policies
CREATE POLICY "Users can manage own ai notes" ON ai_notes FOR ALL USING (auth.uid() = user_id);
