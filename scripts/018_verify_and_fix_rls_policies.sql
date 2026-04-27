-- 018_verify_and_fix_rls_policies.sql
-- Comprehensive RLS policy verification and fix for all tables

-- ==========================================
-- STEP 1: VERIFY EXISTING TABLES AND RLS STATUS
-- ==========================================

SELECT 
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('profiles', 'classes', 'student_classes', 'assignments', 'grades', 'class_announcements', 'class_resources')
ORDER BY tablename;

-- ==========================================
-- STEP 2: ENABLE RLS ON ALL TABLES (if not already enabled)
-- ==========================================

ALTER TABLE IF EXISTS public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.student_classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.class_announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.class_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.user_streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.ai_chat_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.notes ENABLE ROW LEVEL SECURITY;

-- ==========================================
-- STEP 3: DROP EXISTING POLICIES TO RECREATE THEM CLEANLY
-- ==========================================

DO $$
DECLARE
    pol record;
BEGIN
    FOR pol IN 
        SELECT policyname, tablename 
        FROM pg_policies 
        WHERE schemaname = 'public' 
        AND tablename IN ('profiles', 'classes', 'student_classes', 'assignments', 'grades', 'class_announcements', 'class_resources', 'study_sessions', 'user_streaks', 'ai_chat_history', 'activity_log', 'notes')
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, pol.tablename);
    END LOOP;
END $$;

-- ==========================================
-- STEP 4: CREATE RLS POLICIES FOR profiles
-- ==========================================

CREATE POLICY "Users can view their own profile"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id);

CREATE POLICY "Anyone can view teacher profiles"
    ON public.profiles FOR SELECT
    USING (user_role = 'teacher');

-- ==========================================
-- STEP 5: CREATE RLS POLICIES FOR classes
-- ==========================================

-- Teachers can see their own classes
CREATE POLICY "Teachers can view own classes"
    ON public.classes FOR SELECT
    USING (auth.uid() = user_id);

-- Students can view classes they're enrolled in
CREATE POLICY "Students can view enrolled classes"
    ON public.classes FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.student_classes 
            WHERE class_id = classes.id 
            AND student_id = auth.uid() 
            AND is_active = true
        )
    );

-- Anyone can view active classes (for joining by code)
CREATE POLICY "Anyone can view active classes for joining"
    ON public.classes FOR SELECT
    USING (is_active = true);

-- Teachers can create classes
CREATE POLICY "Teachers can create classes"
    ON public.classes FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Teachers can update their own classes
CREATE POLICY "Teachers can update own classes"
    ON public.classes FOR UPDATE
    USING (auth.uid() = user_id);

-- Teachers can delete their own classes
CREATE POLICY "Teachers can delete own classes"
    ON public.classes FOR DELETE
    USING (auth.uid() = user_id);

-- ==========================================
-- STEP 6: CREATE RLS POLICIES FOR student_classes
-- ==========================================

-- Students can see their own enrollments
CREATE POLICY "Students can view own enrollments"
    ON public.student_classes FOR SELECT
    USING (auth.uid() = student_id);

-- Teachers can see enrollments for their classes
CREATE POLICY "Teachers can view class enrollments"
    ON public.student_classes FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.classes 
            WHERE id = student_classes.class_id 
            AND user_id = auth.uid()
        )
    );

-- Students can join classes
CREATE POLICY "Students can join classes"
    ON public.student_classes FOR INSERT
    WITH CHECK (auth.uid() = student_id);

-- Teachers can manage enrollments for their classes
CREATE POLICY "Teachers can manage class enrollments"
    ON public.student_classes FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.classes 
            WHERE id = student_classes.class_id 
            AND user_id = auth.uid()
        )
    );

-- ==========================================
-- STEP 7: CREATE RLS POLICIES FOR assignments
-- ==========================================

-- Teachers can see assignments for their classes
CREATE POLICY "Teachers can view class assignments"
    ON public.assignments FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.classes 
            WHERE id = assignments.class_id 
            AND user_id = auth.uid()
        )
    );

-- Students can see assignments for enrolled classes
CREATE POLICY "Students can view class assignments"
    ON public.assignments FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.student_classes 
            WHERE class_id = assignments.class_id 
            AND student_id = auth.uid() 
            AND is_active = true
        )
    );

-- Teachers can create assignments for their classes
CREATE POLICY "Teachers can create assignments"
    ON public.assignments FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.classes 
            WHERE id = assignments.class_id 
            AND user_id = auth.uid()
        )
    );

-- Teachers can update/delete their own assignments
CREATE POLICY "Teachers can manage own assignments"
    ON public.assignments FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.classes 
            WHERE id = assignments.class_id 
            AND user_id = auth.uid()
        )
    );

-- ==========================================
-- STEP 8: CREATE RLS POLICIES FOR grades
-- ==========================================

-- Students can see their own grades
CREATE POLICY "Students can view own grades"
    ON public.grades FOR SELECT
    USING (auth.uid() = student_id);

-- Teachers can see grades for their class assignments
CREATE POLICY "Teachers can view class grades"
    ON public.grades FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.assignments a
            JOIN public.classes c ON a.class_id = c.id
            WHERE a.id = grades.assignment_id 
            AND c.user_id = auth.uid()
        )
    );

-- Teachers can create/update grades
CREATE POLICY "Teachers can manage grades"
    ON public.grades FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.assignments a
            JOIN public.classes c ON a.class_id = c.id
            WHERE a.id = grades.assignment_id 
            AND c.user_id = auth.uid()
        )
    );

-- ==========================================
-- STEP 9: CREATE RLS POLICIES FOR class_announcements
-- ==========================================

-- Everyone in a class can view announcements
CREATE POLICY "Class members can view announcements"
    ON public.class_announcements FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.student_classes sc
            WHERE sc.class_id = class_announcements.class_id
            AND sc.student_id = auth.uid()
            AND sc.is_active = true
        )
        OR
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = class_announcements.class_id
            AND c.user_id = auth.uid()
        )
    );

-- Teachers can create announcements for their classes
CREATE POLICY "Teachers can create announcements"
    ON public.class_announcements FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = class_announcements.class_id
            AND c.user_id = auth.uid()
        )
    );

-- Teachers can update/delete their announcements
CREATE POLICY "Teachers can manage announcements"
    ON public.class_announcements FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = class_announcements.class_id
            AND c.user_id = auth.uid()
        )
    );

-- ==========================================
-- STEP 10: CREATE RLS POLICIES FOR class_resources
-- ==========================================

-- Everyone in a class can view resources
CREATE POLICY "Class members can view resources"
    ON public.class_resources FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.student_classes sc
            WHERE sc.class_id = class_resources.class_id
            AND sc.student_id = auth.uid()
            AND sc.is_active = true
        )
        OR
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = class_resources.class_id
            AND c.user_id = auth.uid()
        )
    );

-- Teachers can create resources
CREATE POLICY "Teachers can create resources"
    ON public.class_resources FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = class_resources.class_id
            AND c.user_id = auth.uid()
        )
    );

-- Teachers can update/delete their resources
CREATE POLICY "Teachers can manage resources"
    ON public.class_resources FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = class_resources.class_id
            AND c.user_id = auth.uid()
        )
    );

-- ==========================================
-- STEP 11: CREATE RLS POLICIES FOR study_sessions
-- ==========================================

CREATE POLICY "Users can view own study sessions"
    ON public.study_sessions FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own study sessions"
    ON public.study_sessions FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own study sessions"
    ON public.study_sessions FOR UPDATE
    USING (auth.uid() = user_id);

-- ==========================================
-- STEP 12: CREATE RLS POLICIES FOR user_streaks
-- ==========================================

CREATE POLICY "Users can view own streaks"
    ON public.user_streaks FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update own streaks"
    ON public.user_streaks FOR UPDATE
    USING (auth.uid() = user_id);

-- ==========================================
-- STEP 13: CREATE RLS POLICIES FOR ai_chat_history
-- ==========================================

CREATE POLICY "Users can view own chat history"
    ON public.ai_chat_history FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create chat history"
    ON public.ai_chat_history FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- ==========================================
-- STEP 14: CREATE RLS POLICIES FOR activity_log
-- ==========================================

CREATE POLICY "Users can view own activity"
    ON public.activity_log FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create activity"
    ON public.activity_log FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- ==========================================
-- STEP 15: CREATE RLS POLICIES FOR notes
-- ==========================================

CREATE POLICY "Users can view own notes"
    ON public.notes FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create notes"
    ON public.notes FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own notes"
    ON public.notes FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own notes"
    ON public.notes FOR DELETE
    USING (auth.uid() = user_id);

-- ==========================================
-- STEP 16: VERIFY ALL POLICIES WERE CREATED
-- ==========================================

SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- ==========================================
-- STEP 17: GRANT NECESSARY PERMISSIONS
-- ==========================================

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;

-- Grant sequence usage
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- ==========================================
-- VERIFICATION QUERIES
-- ==========================================

-- Check RLS is enabled on all tables
SELECT 
    tablename,
    rowsecurity as rls_enabled,
    (SELECT COUNT(*) FROM pg_policies WHERE tablename = pg_tables.tablename) as policy_count
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('profiles', 'classes', 'student_classes', 'assignments', 'grades', 'class_announcements', 'class_resources')
ORDER BY tablename;
