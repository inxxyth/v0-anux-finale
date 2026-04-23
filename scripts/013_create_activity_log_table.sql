-- Activity Log Table for user activity tracking
-- This replaces hardcoded recent activities with real user actions

CREATE TABLE IF NOT EXISTS public.activity_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    action_type TEXT NOT NULL CHECK (action_type IN (
        'assignment_completed', 'assignment_submitted', 'class_joined', 'class_left',
        'grade_received', 'study_session_started', 'study_session_completed',
        'note_created', 'note_updated', 'ai_chat_started', 'ai_chat_completed',
        'deadline_approaching', 'achievement_unlocked', 'profile_updated'
    )),
    title TEXT NOT NULL,
    description TEXT,
    metadata JSONB DEFAULT '{}',
    related_class_id BIGINT REFERENCES public.classes(id) ON DELETE SET NULL,
    related_assignment_id UUID REFERENCES public.assignments(id) ON DELETE SET NULL,
    related_grade_id UUID REFERENCES public.grades(id) ON DELETE SET NULL,
    is_public BOOLEAN DEFAULT FALSE,
    priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;

-- RLS Policies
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

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_activity_log_user_id ON public.activity_log(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_log_action_type ON public.activity_log(action_type);
CREATE INDEX IF NOT EXISTS idx_activity_log_created_at ON public.activity_log(created_at);
CREATE INDEX IF NOT EXISTS idx_activity_log_related_class_id ON public.activity_log(related_class_id);
CREATE INDEX IF NOT EXISTS idx_activity_log_priority ON public.activity_log(priority);

-- Function to log activities automatically
CREATE OR REPLACE FUNCTION public.log_activity(
    p_user_id UUID,
    p_action_type TEXT,
    p_title TEXT,
    p_description TEXT DEFAULT NULL,
    p_metadata JSONB DEFAULT '{}',
    p_related_class_id BIGINT DEFAULT NULL,
    p_related_assignment_id UUID DEFAULT NULL,
    p_related_grade_id UUID DEFAULT NULL,
    p_is_public BOOLEAN DEFAULT FALSE,
    p_priority TEXT DEFAULT 'normal'
)
RETURNS UUID AS $$
DECLARE
    activity_id UUID;
BEGIN
    INSERT INTO public.activity_log (
        user_id, action_type, title, description, metadata,
        related_class_id, related_assignment_id, related_grade_id,
        is_public, priority
    ) VALUES (
        p_user_id, p_action_type, p_title, p_description, p_metadata,
        p_related_class_id, p_related_assignment_id, p_related_grade_id,
        p_is_public, p_priority
    ) RETURNING id INTO activity_id;
    
    RETURN activity_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get recent activities for a user
CREATE OR REPLACE FUNCTION public.get_user_recent_activities(p_user_id UUID, p_limit INTEGER DEFAULT 10)
RETURNS TABLE (
    id UUID,
    action_type TEXT,
    title TEXT,
    description TEXT,
    metadata JSONB,
    related_class_id BIGINT,
    related_assignment_id UUID,
    related_grade_id UUID,
    is_public BOOLEAN,
    priority TEXT,
    created_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        al.id, al.action_type, al.title, al.description, al.metadata,
        al.related_class_id, al.related_assignment_id, al.related_grade_id,
        al.is_public, al.priority, al.created_at
    FROM public.activity_log al
    WHERE al.user_id = p_user_id
    ORDER BY al.created_at DESC
    LIMIT p_limit;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
