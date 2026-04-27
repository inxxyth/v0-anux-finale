-- 015_create_dashboard_stats_functions.sql
-- Create RPC functions for dashboard stats

-- ==========================================
-- FUNCTION: Get Teacher Dashboard Stats
-- ==========================================
CREATE OR REPLACE FUNCTION public.get_teacher_dashboard_stats(p_user_id UUID)
RETURNS TABLE(
    active_classes BIGINT,
    total_students BIGINT,
    pending_assignments BIGINT,
    average_score NUMERIC
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(DISTINCT c.id) as active_classes,
        COALESCE(SUM(c.current_students), 0) as total_students,
        COUNT(DISTINCT a.id) as pending_assignments,
        COALESCE(AVG(g.score) FILTER (WHERE g.status = 'graded'), 0) as average_score
    FROM public.classes c
    LEFT JOIN public.assignments a ON c.id = a.class_id AND a.is_active = true
    LEFT JOIN public.grades g ON a.id = g.assignment_id
    WHERE c.user_id = p_user_id
    AND c.is_active = true;
END;
$$;

-- ==========================================
-- FUNCTION: Get Student Dashboard Stats
-- ==========================================
CREATE OR REPLACE FUNCTION public.get_student_dashboard_stats(p_user_id UUID)
RETURNS TABLE(
    enrolled_classes BIGINT,
    completed_assignments BIGINT,
    pending_assignments BIGINT,
    average_score NUMERIC,
    study_streak BIGINT,
    weekly_goal_percentage NUMERIC
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(DISTINCT sc.class_id) as enrolled_classes,
        COUNT(DISTINCT g.id) FILTER (WHERE g.status = 'graded') as completed_assignments,
        COUNT(DISTINCT g.id) FILTER (WHERE g.status = 'pending') as pending_assignments,
        COALESCE(AVG(g.score) FILTER (WHERE g.status = 'graded'), 0) as average_score,
        COALESCE(us.current_streak, 0) as study_streak,
        COALESCE(
            (SELECT (SUM(duration_minutes)::NUMERIC / NULLIF(us.weekly_goal_target_minutes, 0) * 100)
             FROM public.study_sessions 
             WHERE user_id = p_user_id 
             AND session_date >= DATE_TRUNC('week', CURRENT_DATE)), 0
        ) as weekly_goal_percentage
    FROM public.student_classes sc
    LEFT JOIN public.grades g ON sc.student_id = g.student_id
    LEFT JOIN public.user_streaks us ON sc.student_id = us.user_id
    WHERE sc.student_id = p_user_id
    AND sc.is_active = true;
END;
$$;

-- Verify functions were created
SELECT 
    proname as function_name,
    proargnames as arguments,
    prorettype::regtype as return_type
FROM pg_proc 
WHERE proname IN ('get_teacher_dashboard_stats', 'get_student_dashboard_stats')
AND pronamespace = 'public'::regnamespace;
