-- 002_enable_rls_policies.sql
-- Enable Row Level Security and create policies for all tables

-- ==========================================
-- PROFILES TABLE RLS
-- ==========================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Users can view their own profile
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

-- Users can insert their own profile
CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Teachers can view student profiles in their classes
CREATE POLICY "profiles_teachers_view_students" ON public.profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.student_classes sc
      JOIN public.classes c ON sc.class_id = c.id
      WHERE sc.student_id = profiles.id
      AND c.teacher_id = auth.uid()
    )
  );

-- ==========================================
-- CLASSES TABLE RLS
-- ==========================================
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;

-- Teachers can view their own classes
CREATE POLICY "classes_teachers_select_own" ON public.classes
  FOR SELECT USING (teacher_id = auth.uid());

-- Students can view classes they're enrolled in
CREATE POLICY "classes_students_select_enrolled" ON public.classes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.student_classes sc
      WHERE sc.class_id = id AND sc.student_id = auth.uid() AND sc.is_active = true
    )
  );

-- Anyone can view active classes (for joining)
CREATE POLICY "classes_public_view_active" ON public.classes
  FOR SELECT USING (is_active = true);

-- Teachers can create classes
CREATE POLICY "classes_teachers_insert" ON public.classes
  FOR INSERT WITH CHECK (
    teacher_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.user_role = 'teacher'
    )
  );

-- Teachers can update their own classes
CREATE POLICY "classes_teachers_update_own" ON public.classes
  FOR UPDATE USING (teacher_id = auth.uid());

-- Teachers can delete their own classes
CREATE POLICY "classes_teachers_delete_own" ON public.classes
  FOR DELETE USING (teacher_id = auth.uid());

-- ==========================================
-- STUDENT_CLASSES TABLE RLS
-- ==========================================
ALTER TABLE public.student_classes ENABLE ROW LEVEL SECURITY;

-- Students can view their own enrollments
CREATE POLICY "student_classes_students_select_own" ON public.student_classes
  FOR SELECT USING (student_id = auth.uid());

-- Teachers can view enrollments for their classes
CREATE POLICY "student_classes_teachers_select" ON public.student_classes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.classes c
      WHERE c.id = class_id AND c.teacher_id = auth.uid()
    )
  );

-- Students can enroll themselves
CREATE POLICY "student_classes_students_insert" ON public.student_classes
  FOR INSERT WITH CHECK (
    student_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.user_role = 'student'
    )
  );

-- Students can update their own enrollments
CREATE POLICY "student_classes_students_update_own" ON public.student_classes
  FOR UPDATE USING (student_id = auth.uid());

-- ==========================================
-- ASSIGNMENTS TABLE RLS
-- ==========================================
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;

-- Teachers can view assignments in their classes
CREATE POLICY "assignments_teachers_select" ON public.assignments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.classes c
      WHERE c.id = class_id AND c.teacher_id = auth.uid()
    )
  );

-- Students can view assignments in classes they're enrolled in
CREATE POLICY "assignments_students_select" ON public.assignments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.student_classes sc
      WHERE sc.class_id = class_id AND sc.student_id = auth.uid() AND sc.is_active = true
    )
  );

-- Teachers can create assignments for their classes
CREATE POLICY "assignments_teachers_insert" ON public.assignments
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.classes c
      WHERE c.id = class_id AND c.teacher_id = auth.uid()
    )
  );

-- Teachers can update assignments in their classes
CREATE POLICY "assignments_teachers_update" ON public.assignments
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.classes c
      WHERE c.id = class_id AND c.teacher_id = auth.uid()
    )
  );

-- Teachers can delete assignments in their classes
CREATE POLICY "assignments_teachers_delete" ON public.assignments
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.classes c
      WHERE c.id = class_id AND c.teacher_id = auth.uid()
    )
  );

-- ==========================================
-- GRADES TABLE RLS
-- ==========================================
ALTER TABLE public.grades ENABLE ROW LEVEL SECURITY;

-- Students can view their own grades
CREATE POLICY "grades_students_select_own" ON public.grades
  FOR SELECT USING (student_id = auth.uid());

-- Teachers can view grades for their classes
CREATE POLICY "grades_teachers_select" ON public.grades
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.assignments a
      JOIN public.classes c ON a.class_id = c.id
      WHERE a.id = assignment_id AND c.teacher_id = auth.uid()
    )
  );

-- Students can submit grades (create pending entries)
CREATE POLICY "grades_students_insert" ON public.grades
  FOR INSERT WITH CHECK (
    student_id = auth.uid() AND
    status = 'pending'
  );

-- Students can update their own pending submissions
CREATE POLICY "grades_students_update_pending" ON public.grades
  FOR UPDATE USING (
    student_id = auth.uid() AND status = 'pending'
  );

-- Teachers can update grades for their classes (for grading)
CREATE POLICY "grades_teachers_update" ON public.grades
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.assignments a
      JOIN public.classes c ON a.class_id = c.id
      WHERE a.id = assignment_id AND c.teacher_id = auth.uid()
    )
  );

-- ==========================================
-- STUDY_SESSIONS TABLE RLS
-- ==========================================
ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;

-- Users can view their own study sessions
CREATE POLICY "study_sessions_select_own" ON public.study_sessions
  FOR SELECT USING (user_id = auth.uid());

-- Users can create their own study sessions
CREATE POLICY "study_sessions_insert_own" ON public.study_sessions
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Users can update their own study sessions
CREATE POLICY "study_sessions_update_own" ON public.study_sessions
  FOR UPDATE USING (user_id = auth.uid());

-- Users can delete their own study sessions
CREATE POLICY "study_sessions_delete_own" ON public.study_sessions
  FOR DELETE USING (user_id = auth.uid());

-- ==========================================
-- AI_CHAT_HISTORY TABLE RLS
-- ==========================================
ALTER TABLE public.ai_chat_history ENABLE ROW LEVEL SECURITY;

-- Users can view their own chat history
CREATE POLICY "ai_chat_history_select_own" ON public.ai_chat_history
  FOR SELECT USING (user_id = auth.uid());

-- Users can create their own chat history
CREATE POLICY "ai_chat_history_insert_own" ON public.ai_chat_history
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Users can update their own chat history
CREATE POLICY "ai_chat_history_update_own" ON public.ai_chat_history
  FOR UPDATE USING (user_id = auth.uid());

-- ==========================================
-- ACTIVITY_LOG TABLE RLS
-- ==========================================
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;

-- Users can view their own activity
CREATE POLICY "activity_log_select_own" ON public.activity_log
  FOR SELECT USING (user_id = auth.uid());

-- Users can create their own activity entries
CREATE POLICY "activity_log_insert_own" ON public.activity_log
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- ==========================================
-- NOTES TABLE RLS
-- ==========================================
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;

-- Users can view their own notes
CREATE POLICY "notes_select_own" ON public.notes
  FOR SELECT USING (user_id = auth.uid());

-- Users can create their own notes
CREATE POLICY "notes_insert_own" ON public.notes
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Users can update their own notes
CREATE POLICY "notes_update_own" ON public.notes
  FOR UPDATE USING (user_id = auth.uid());

-- Users can delete their own notes
CREATE POLICY "notes_delete_own" ON public.notes
  FOR DELETE USING (user_id = auth.uid());

-- ==========================================
-- USER_STREAKS TABLE RLS
-- ==========================================
ALTER TABLE public.user_streaks ENABLE ROW LEVEL SECURITY;

-- Users can view their own streaks
CREATE POLICY "user_streaks_select_own" ON public.user_streaks
  FOR SELECT USING (user_id = auth.uid());

-- Users can create their own streaks
CREATE POLICY "user_streaks_insert_own" ON public.user_streaks
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Users can update their own streaks
CREATE POLICY "user_streaks_update_own" ON public.user_streaks
  FOR UPDATE USING (user_id = auth.uid());
