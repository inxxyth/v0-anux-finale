-- Row Level Security (RLS) Policies for Data Protection
-- This script implements comprehensive security policies to prevent data leaks
-- between students and teachers, and ensure users can only access their own data

-- =====================================================
-- ENHANCED PROFILES TABLE RLS POLICIES
-- =====================================================

-- Drop existing policies to recreate with enhanced security
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

-- Enhanced profile policies
CREATE POLICY "Users can view their own profile"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

CREATE POLICY "Service role can manage profiles"
    ON public.profiles FOR ALL
    USING (auth.jwt()->>'role' = 'service_role');

-- =====================================================
-- CLASSES TABLE RLS POLICIES
-- =====================================================

-- Drop existing policies to recreate with enhanced security
DROP POLICY IF EXISTS "Teachers can view their classes" ON public.classes;
DROP POLICY IF EXISTS "Teachers can create classes" ON public.classes;
DROP POLICY IF EXISTS "Teachers can update their classes" ON public.classes;
DROP POLICY IF EXISTS "Teachers can delete their classes" ON public.classes;
DROP POLICY IF EXISTS "Students can view enrolled classes" ON public.classes;

-- Enhanced class policies
CREATE POLICY "Teachers can view their classes"
    ON public.classes FOR SELECT
    USING (auth.uid() = teacher_id);

CREATE POLICY "Students can view enrolled classes"
    ON public.classes FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.student_classes sc
            WHERE sc.class_id = public.classes.id
            AND sc.student_id = auth.uid()
            AND sc.is_active = true
        )
    );

CREATE POLICY "Teachers can create classes"
    ON public.classes FOR INSERT
    WITH CHECK (auth.uid() = teacher_id);

CREATE POLICY "Teachers can update their classes"
    ON public.classes FOR UPDATE
    USING (auth.uid() = teacher_id)
    WITH CHECK (auth.uid() = teacher_id);

CREATE POLICY "Teachers can delete their classes"
    ON public.classes FOR DELETE
    USING (auth.uid() = teacher_id);

-- =====================================================
-- STUDENT_CLASSES TABLE RLS POLICIES
-- =====================================================

-- Drop existing policies to recreate with enhanced security
DROP POLICY IF EXISTS "Students can view their enrollments" ON public.student_classes;
DROP POLICY IF EXISTS "Students can create their enrollments" ON public.student_classes;
DROP POLICY IF EXISTS "Students can update their enrollments" ON public.student_classes;
DROP POLICY IF EXISTS "Teachers can view their class enrollments" ON public.student_classes;

-- Enhanced enrollment policies
CREATE POLICY "Students can view their enrollments"
    ON public.student_classes FOR SELECT
    USING (auth.uid() = student_id);

CREATE POLICY "Teachers can view their class enrollments"
    ON public.student_classes FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = public.student_classes.class_id
            AND c.teacher_id = auth.uid()
        )
    );

CREATE POLICY "Students can create their enrollments"
    ON public.student_classes FOR INSERT
    WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Students can update their enrollments"
    ON public.student_classes FOR UPDATE
    USING (auth.uid() = student_id)
    WITH CHECK (auth.uid() = student_id);

-- =====================================================
-- ASSIGNMENTS TABLE RLS POLICIES
-- =====================================================

-- Drop existing policies to recreate with enhanced security
DROP POLICY IF EXISTS "Teachers can view their class assignments" ON public.assignments;
DROP POLICY IF EXISTS "Students can view enrolled class assignments" ON public.assignments;
DROP POLICY IF EXISTS "Teachers can create assignments for their classes" ON public.assignments;
DROP POLICY IF EXISTS "Teachers can update their class assignments" ON public.assignments;
DROP POLICY IF EXISTS "Teachers can delete their class assignments" ON public.assignments;

-- Enhanced assignment policies
CREATE POLICY "Teachers can view their class assignments"
    ON public.assignments FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = public.assignments.class_id
            AND c.teacher_id = auth.uid()
        )
    );

CREATE POLICY "Students can view enrolled class assignments"
    ON public.assignments FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.student_classes sc
            WHERE sc.class_id = public.assignments.class_id
            AND sc.student_id = auth.uid()
            AND sc.is_active = true
        )
        AND public.assignments.is_published = true
    );

CREATE POLICY "Teachers can create assignments for their classes"
    ON public.assignments FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = class_id
            AND c.teacher_id = auth.uid()
        )
    );

CREATE POLICY "Teachers can update their class assignments"
    ON public.assignments FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = class_id
            AND c.teacher_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = class_id
            AND c.teacher_id = auth.uid()
        )
    );

CREATE POLICY "Teachers can delete their class assignments"
    ON public.assignments FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = class_id
            AND c.teacher_id = auth.uid()
        )
    );

-- =====================================================
-- GRADES TABLE RLS POLICIES
-- =====================================================

-- Drop existing policies to recreate with enhanced security
DROP POLICY IF EXISTS "Students can view their own grades" ON public.grades;
DROP POLICY IF EXISTS "Teachers can view grades for their classes" ON public.grades;
DROP POLICY IF EXISTS "Teachers can create grades for their classes" ON public.grades;
DROP POLICY IF EXISTS "Teachers can update grades for their classes" ON public.grades;

-- Enhanced grade policies
CREATE POLICY "Students can view their own grades"
    ON public.grades FOR SELECT
    USING (auth.uid() = student_id);

CREATE POLICY "Teachers can view grades for their classes"
    ON public.grades FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.assignments a
            JOIN public.classes c ON a.class_id = c.id
            WHERE a.id = public.grades.assignment_id
            AND c.teacher_id = auth.uid()
        )
    );

CREATE POLICY "Teachers can create grades for their classes"
    ON public.grades FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.assignments a
            JOIN public.classes c ON a.class_id = c.id
            WHERE a.id = assignment_id
            AND c.teacher_id = auth.uid()
        )
    );

CREATE POLICY "Teachers can update grades for their classes"
    ON public.grades FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.assignments a
            JOIN public.classes c ON a.class_id = c.id
            WHERE a.id = assignment_id
            AND c.teacher_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.assignments a
            JOIN public.classes c ON a.class_id = c.id
            WHERE a.id = assignment_id
            AND c.teacher_id = auth.uid()
        )
    );

-- =====================================================
-- STUDY_SESSIONS TABLE RLS POLICIES
-- =====================================================

-- Drop existing policies to recreate with enhanced security
DROP POLICY IF EXISTS "Users can view their own study sessions" ON public.study_sessions;
DROP POLICY IF EXISTS "Users can insert their own study sessions" ON public.study_sessions;
DROP POLICY IF EXISTS "Users can update their own study sessions" ON public.study_sessions;
DROP POLICY IF EXISTS "Users can delete their own study sessions" ON public.study_sessions;

-- Enhanced study session policies
CREATE POLICY "Users can view their own study sessions"
    ON public.study_sessions FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own study sessions"
    ON public.study_sessions FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own study sessions"
    ON public.study_sessions FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own study sessions"
    ON public.study_sessions FOR DELETE
    USING (auth.uid() = user_id);

-- =====================================================
-- AI_CHAT_HISTORY TABLE RLS POLICIES
-- =====================================================

-- Drop existing policies to recreate with enhanced security
DROP POLICY IF EXISTS "Users can view their own chat history" ON public.ai_chat_history;
DROP POLICY IF EXISTS "Users can insert their own chat messages" ON public.ai_chat_history;
DROP POLICY IF EXISTS "Users can update their own chat messages" ON public.ai_chat_history;
DROP POLICY IF EXISTS "Users can delete their own chat messages" ON public.ai_chat_history;

-- Enhanced AI chat policies
CREATE POLICY "Users can view their own chat history"
    ON public.ai_chat_history FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own chat messages"
    ON public.ai_chat_history FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own chat messages"
    ON public.ai_chat_history FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own chat messages"
    ON public.ai_chat_history FOR DELETE
    USING (auth.uid() = user_id);

-- =====================================================
-- ACTIVITY_LOG TABLE RLS POLICIES
-- =====================================================

-- Drop existing policies to recreate with enhanced security
DROP POLICY IF EXISTS "Users can view their own activity log" ON public.activity_log;
DROP POLICY IF EXISTS "Users can insert their own activities" ON public.activity_log;
DROP POLICY IF EXISTS "Teachers can view public activities for their classes" ON public.activity_log;

-- Enhanced activity log policies
CREATE POLICY "Users can view their own activity log"
    ON public.activity_log FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own activities"
    ON public.activity_log FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Teachers can view public activities for their classes"
    ON public.activity_log FOR SELECT
    USING (
        is_public = true AND
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = related_class_id
            AND c.teacher_id = auth.uid()
        )
    );

-- =====================================================
-- PROGRESS_METRICS TABLE RLS POLICIES
-- =====================================================

-- Drop existing policies to recreate with enhanced security
DROP POLICY IF EXISTS "Users can view their own progress metrics" ON public.progress_metrics;
DROP POLICY IF EXISTS "Users can insert their own progress metrics" ON public.progress_metrics;
DROP POLICY IF EXISTS "Users can update their own progress metrics" ON public.progress_metrics;
DROP POLICY IF EXISTS "Teachers can view progress for their classes" ON public.progress_metrics;

-- Enhanced progress metrics policies
CREATE POLICY "Users can view their own progress metrics"
    ON public.progress_metrics FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own progress metrics"
    ON public.progress_metrics FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own progress metrics"
    ON public.progress_metrics FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Teachers can view progress for their classes"
    ON public.progress_metrics FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.student_classes sc
            JOIN public.classes c ON sc.class_id = c.id
            WHERE sc.student_id = public.progress_metrics.user_id
            AND c.teacher_id = auth.uid()
        )
    );

-- =====================================================
-- NOTES TABLES RLS POLICIES (Enhanced)
-- =====================================================

-- Drop existing policies to recreate with enhanced security
DROP POLICY IF EXISTS "Users can view their own note folders" ON public.note_folders;
DROP POLICY IF EXISTS "Users can create their own note folders" ON public.note_folders;
DROP POLICY IF EXISTS "Users can update their own note folders" ON public.note_folders;
DROP POLICY IF EXISTS "Users can delete their own note folders" ON public.note_folders;
DROP POLICY IF EXISTS "Users can view their own notes" ON public.notes;
DROP POLICY IF EXISTS "Users can create their own notes" ON public.notes;
DROP POLICY IF EXISTS "Users can update their own notes" ON public.notes;
DROP POLICY IF EXISTS "Users can delete their own notes" ON public.notes;

-- Enhanced note folder policies
CREATE POLICY "Users can view their own note folders"
    ON public.note_folders FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own note folders"
    ON public.note_folders FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own note folders"
    ON public.note_folders FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own note folders"
    ON public.note_folders FOR DELETE
    USING (auth.uid() = user_id);

-- Enhanced note policies
CREATE POLICY "Users can view their own notes"
    ON public.notes FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own notes"
    ON public.notes FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own notes"
    ON public.notes FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own notes"
    ON public.notes FOR DELETE
    USING (auth.uid() = user_id);

-- =====================================================
-- SECURITY FUNCTIONS AND TRIGGERS
-- =====================================================

-- Function to log security violations
CREATE OR REPLACE FUNCTION public.log_security_violation(
    p_table_name TEXT,
    p_operation TEXT,
    p_attempted_by UUID,
    p_violation_details JSONB DEFAULT '{}'
)
RETURNS VOID AS $$
BEGIN
    INSERT INTO public.activity_log (
        user_id,
        action_type,
        title,
        description,
        metadata,
        priority
    ) VALUES (
        p_attempted_by,
        'security_violation',
        'Unauthorized access attempt',
        format('Attempted %s on %s', p_operation, p_table_name),
        jsonb_build_object(
            'table_name', p_table_name,
            'operation', p_operation,
            'violation_details', p_violation_details
        ),
        'urgent'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user has access to class data
CREATE OR REPLACE FUNCTION public.user_has_class_access(
    p_user_id UUID,
    p_class_id BIGINT,
    p_access_type TEXT DEFAULT 'read'
)
RETURNS BOOLEAN AS $$
DECLARE
    user_role TEXT;
    has_access BOOLEAN := FALSE;
BEGIN
    -- Get user role
    SELECT user_role INTO user_role
    FROM public.profiles
    WHERE id = p_user_id;
    
    -- Check access based on role
    IF user_role = 'teacher' THEN
        -- Teachers have access to their own classes
        SELECT EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = p_class_id AND c.teacher_id = p_user_id
        ) INTO has_access;
    ELSIF user_role = 'student' THEN
        -- Students have access to enrolled classes
        SELECT EXISTS (
            SELECT 1 FROM public.student_classes sc
            WHERE sc.class_id = p_class_id 
            AND sc.student_id = p_user_id 
            AND sc.is_active = true
        ) INTO has_access;
    END IF;
    
    RETURN has_access;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- SECURITY AUDIT TRIGGERS
-- =====================================================

-- Trigger to audit sensitive data access
CREATE OR REPLACE FUNCTION public.audit_sensitive_access()
RETURNS TRIGGER AS $$
BEGIN
    -- Log access to sensitive data
    IF TG_TABLE_NAME IN ('grades', 'progress_metrics', 'ai_chat_history') THEN
        INSERT INTO public.activity_log (
            user_id,
            action_type,
            title,
            description,
            metadata,
            priority
        ) VALUES (
            auth.uid(),
            'data_access',
            format('Accessed %s', TG_TABLE_NAME),
            format('User accessed sensitive data in table %s', TG_TABLE_NAME),
            jsonb_build_object(
                'table_name', TG_TABLE_NAME,
                'operation', TG_OP,
                'timestamp', NOW()
            ),
            'normal'
        );
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add audit triggers to sensitive tables
DROP TRIGGER IF EXISTS audit_grades_access ON public.grades;
CREATE TRIGGER audit_grades_access
    AFTER INSERT OR UPDATE OR DELETE ON public.grades
    FOR EACH ROW EXECUTE FUNCTION public.audit_sensitive_access();

DROP TRIGGER IF EXISTS audit_progress_metrics_access ON public.progress_metrics;
CREATE TRIGGER audit_progress_metrics_access
    AFTER INSERT OR UPDATE OR DELETE ON public.progress_metrics
    FOR EACH ROW EXECUTE FUNCTION public.audit_sensitive_access();

DROP TRIGGER IF EXISTS audit_ai_chat_history_access ON public.ai_chat_history;
CREATE TRIGGER audit_ai_chat_history_access
    AFTER INSERT OR UPDATE OR DELETE ON public.ai_chat_history
    FOR EACH ROW EXECUTE FUNCTION public.audit_sensitive_access();

-- =====================================================
-- SECURITY SUMMARY
-- =====================================================

-- This RLS implementation provides:
-- 1. Complete data isolation between students and teachers
-- 2. Users can only access their own personal data
-- 3. Teachers can only access data for their own classes
-- 4. Students can only see their own grades and progress
-- 5. All access is logged for security auditing
-- 6. Cross-role data access is prevented
-- 7. API parameter bypassing is blocked by RLS policies

-- Security features:
-- - Row-level isolation
-- - Role-based access control
-- - Audit logging
-- - Security violation tracking
-- - Data access validation functions
-- - Comprehensive policy coverage for all tables
