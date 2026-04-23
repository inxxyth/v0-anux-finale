-- Performance Optimization Views for Analytics
-- These views provide pre-calculated metrics for optimal performance

-- User Analytics View - Pre-calculated metrics for students
CREATE OR REPLACE VIEW public.user_analytics AS
SELECT 
    p.id as user_id,
    p.full_name,
    p.user_role,
    COUNT(DISTINCT sc.class_id) as total_classes,
    COUNT(DISTINCT CASE WHEN sc.is_active THEN sc.class_id END) as active_classes,
    COALESCE(AVG(g.score), 0) as average_grade,
    COALESCE(AVG(g.percentage), 0) as average_percentage,
    COUNT(DISTINCT g.id) as total_graded_assignments,
    COUNT(DISTINCT CASE WHEN g.score >= 90 THEN g.id END) as excellent_assignments,
    COUNT(DISTINCT CASE WHEN g.score >= 80 AND g.score < 90 THEN g.id END) as good_assignments,
    COUNT(DISTINCT CASE WHEN g.score >= 70 AND g.score < 80 THEN g.id END) as satisfactory_assignments,
    COUNT(DISTINCT CASE WHEN g.score < 70 THEN g.id END) as needs_improvement_assignments,
    COALESCE(SUM(ss.duration_minutes), 0) as total_study_minutes,
    COALESCE(SUM(ss.duration_minutes), 0) / 60.0 as total_study_hours,
    COUNT(DISTINCT ss.id) as total_study_sessions,
    COALESCE(AVG(ss.duration_minutes), 0) as avg_session_duration_minutes,
    COUNT(DISTINCT ach.id) as total_assignments,
    COUNT(DISTINCT CASE WHEN ach.due_date >= NOW() THEN ach.id END) as upcoming_assignments,
    COUNT(DISTINCT CASE WHEN ach.due_date < NOW() AND g.status = 'pending' THEN ach.id END) as overdue_assignments,
    COUNT(DISTINCT chat.session_id) as total_ai_conversations,
    COUNT(DISTINCT chat.id) as total_ai_messages,
    COALESCE(AVG(pm.current_level), 0) as avg_progress_level,
    COUNT(DISTINCT pm.skill_area) as skills_tracked,
    COALESCE(SUM(pm.streak_days), 0) as total_streak_days,
    COALESCE(MAX(pm.streak_days), 0) as longest_streak,
    -- Study time this week
    COALESCE(SUM(CASE WHEN ss.started_at >= date_trunc('week', NOW()) THEN ss.duration_minutes END), 0) as study_minutes_this_week,
    -- Study time this month
    COALESCE(SUM(CASE WHEN ss.started_at >= date_trunc('month', NOW()) THEN ss.duration_minutes END), 0) as study_minutes_this_month,
    -- Recent activity count
    (SELECT COUNT(*) FROM public.activity_log al WHERE al.user_id = p.id AND al.created_at >= NOW() - INTERVAL '7 days') as activities_this_week
FROM profiles p
LEFT JOIN student_classes sc ON p.id = sc.student_id
LEFT JOIN grades g ON p.id = g.student_id
LEFT JOIN assignments ach ON sc.class_id = ach.class_id AND ach.is_published = true
LEFT JOIN study_sessions ss ON p.id = ss.user_id
LEFT JOIN ai_chat_history chat ON p.id = chat.user_id
LEFT JOIN progress_metrics pm ON p.id = pm.user_id
GROUP BY p.id, p.full_name, p.user_role;

-- Class Performance View - Teacher analytics with generated columns
CREATE OR REPLACE VIEW public.class_performance AS
SELECT 
    c.id as class_id,
    c.name as class_name,
    c.subject,
    c.teacher_id,
    tp.full_name as teacher_name,
    COUNT(sc.student_id) as enrolled_students,
    COUNT(CASE WHEN sc.is_active THEN sc.student_id END) as active_students,
    COUNT(DISTINCT ach.id) as total_assignments,
    COUNT(DISTINCT CASE WHEN ach.is_published THEN ach.id END) as published_assignments,
    COUNT(DISTINCT CASE WHEN ach.due_date >= NOW() THEN ach.id END) as upcoming_assignments,
    COUNT(DISTINCT g.id) as total_graded_submissions,
    COUNT(DISTINCT CASE WHEN g.status = 'graded' THEN g.id END) as graded_submissions,
    COUNT(DISTINCT CASE WHEN g.status = 'pending' THEN g.id END) as pending_submissions,
    COUNT(DISTINCT CASE WHEN g.status = 'missing' THEN g.id END) as missing_submissions,
    COALESCE(AVG(g.score), 0) as class_average_score,
    COALESCE(AVG(g.percentage), 0) as class_average_percentage,
    COALESCE(MAX(g.score), 0) as highest_score,
    COALESCE(MIN(g.score), 0) as lowest_score,
    -- Grade distribution
    COUNT(DISTINCT CASE WHEN g.score >= 90 THEN g.id END) as a_grades,
    COUNT(DISTINCT CASE WHEN g.score >= 80 AND g.score < 90 THEN g.id END) as b_grades,
    COUNT(DISTINCT CASE WHEN g.score >= 70 AND g.score < 80 THEN g.id END) as c_grades,
    COUNT(DISTINCT CASE WHEN g.score >= 60 AND g.score < 70 THEN g.id END) as d_grades,
    COUNT(DISTINCT CASE WHEN g.score < 60 THEN g.id END) as f_grades,
    -- Success rates
    CASE 
        WHEN COUNT(DISTINCT ach.id) > 0 THEN 
            ROUND((COUNT(DISTINCT CASE WHEN g.score >= 70 THEN g.id END) * 100.0 / COUNT(DISTINCT ach.id)), 2)
        ELSE 0 
    END as success_rate,
    CASE 
        WHEN COUNT(DISTINCT ach.id) > 0 THEN 
            ROUND((COUNT(DISTINCT g.id) * 100.0 / COUNT(DISTINCT ach.id)), 2)
        ELSE 0 
    END as submission_rate,
    -- Study metrics for this class
    COALESCE(SUM(ss.duration_minutes), 0) as total_class_study_minutes,
    COALESCE(AVG(ss.duration_minutes), 0) as avg_session_duration,
    COUNT(DISTINCT ss.id) as total_study_sessions,
    -- Recent activity
    (SELECT COUNT(*) FROM public.activity_log al WHERE al.related_class_id = c.id AND al.created_at >= NOW() - INTERVAL '7 days') as activities_this_week
FROM classes c
LEFT JOIN profiles tp ON c.teacher_id = tp.id
LEFT JOIN student_classes sc ON c.id = sc.class_id
LEFT JOIN assignments ach ON c.id = ach.class_id
LEFT JOIN grades g ON ach.id = g.assignment_id
LEFT JOIN study_sessions ss ON c.id = ss.class_id
GROUP BY c.id, c.name, c.subject, c.teacher_id, tp.full_name;

-- Subject Performance View - Cross-class analytics
CREATE OR REPLACE VIEW public.subject_performance AS
SELECT 
    pm.subject,
    COUNT(DISTINCT pm.user_id) as students_studying,
    AVG(pm.current_level) as avg_mastery_level,
    MAX(pm.current_level) as highest_mastery,
    MIN(pm.current_level) as lowest_mastery,
    COUNT(DISTINCT pm.skill_area) as total_skills_tracked,
    SUM(pm.total_practice_time_minutes) as total_study_minutes,
    AVG(pm.total_practice_time_minutes) as avg_study_minutes_per_student,
    SUM(pm.sessions_completed) as total_sessions,
    AVG(pm.sessions_completed) as avg_sessions_per_student,
    COUNT(DISTINCT CASE WHEN pm.mastery_level = 'expert' THEN pm.user_id END) as expert_students,
    COUNT(DISTINCT CASE WHEN pm.mastery_level = 'advanced' THEN pm.user_id END) as advanced_students,
    COUNT(DISTINCT CASE WHEN pm.mastery_level = 'intermediate' THEN pm.user_id END) as intermediate_students,
    COUNT(DISTINCT CASE WHEN pm.mastery_level = 'beginner' THEN pm.user_id END) as beginner_students,
    COUNT(DISTINCT CASE WHEN pm.mastery_level = 'novice' THEN pm.user_id END) as novice_students
FROM progress_metrics pm
GROUP BY pm.subject
ORDER BY avg_mastery_level DESC;

-- Assignment Analytics View - Detailed assignment performance
CREATE OR REPLACE VIEW public.assignment_analytics AS
SELECT 
    ach.id as assignment_id,
    ach.title,
    ach.description,
    ach.assignment_type,
    ach.max_points,
    ach.due_date,
    ach.is_published,
    c.name as class_name,
    c.subject as class_subject,
    tp.full_name as teacher_name,
    COUNT(DISTINCT sc.student_id) as total_students,
    COUNT(DISTINCT g.id) as total_submissions,
    COUNT(DISTINCT CASE WHEN g.status = 'graded' THEN g.id END) as graded_submissions,
    COUNT(DISTINCT CASE WHEN g.status = 'pending' THEN g.id END) as pending_submissions,
    COUNT(DISTINCT CASE WHEN g.status = 'missing' THEN g.id END) as missing_submissions,
    COALESCE(AVG(g.score), 0) as average_score,
    COALESCE(AVG(g.percentage), 0) as average_percentage,
    COALESCE(MAX(g.score), 0) as highest_score,
    COALESCE(MIN(g.score), 0) as lowest_score,
    -- Grade distribution
    COUNT(DISTINCT CASE WHEN g.score >= 90 THEN g.id END) as a_count,
    COUNT(DISTINCT CASE WHEN g.score >= 80 AND g.score < 90 THEN g.id END) as b_count,
    COUNT(DISTINCT CASE WHEN g.score >= 70 AND g.score < 80 THEN g.id END) as c_count,
    COUNT(DISTINCT CASE WHEN g.score >= 60 AND g.score < 70 THEN g.id END) as d_count,
    COUNT(DISTINCT CASE WHEN g.score < 60 THEN g.id END) as f_count,
    -- Late submissions
    COUNT(DISTINCT CASE WHEN g.is_late THEN g.id END) as late_submissions,
    CASE 
        WHEN COUNT(DISTINCT sc.student_id) > 0 THEN 
            ROUND((COUNT(DISTINCT g.id) * 100.0 / COUNT(DISTINCT sc.student_id)), 2)
        ELSE 0 
    END as submission_rate,
    CASE 
        WHEN COUNT(DISTINCT sc.student_id) > 0 THEN 
            ROUND((COUNT(DISTINCT CASE WHEN g.score >= 70 THEN g.id END) * 100.0 / COUNT(DISTINCT sc.student_id)), 2)
        ELSE 0 
    END as success_rate,
    ach.created_at
FROM assignments ach
LEFT JOIN classes c ON ach.class_id = c.id
LEFT JOIN profiles tp ON c.teacher_id = tp.id
LEFT JOIN student_classes sc ON ach.class_id = sc.class_id AND sc.is_active = true
LEFT JOIN grades g ON ach.id = g.assignment_id
GROUP BY ach.id, ach.title, ach.description, ach.assignment_type, ach.max_points, ach.due_date, ach.is_published, c.name, c.subject, tp.full_name, ach.created_at
ORDER BY ach.due_date DESC;
