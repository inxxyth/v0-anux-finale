-- 013_verify_schema.sql
-- Verify all required tables, columns, and RLS policies exist

-- Check all tables
SELECT 
    table_name,
    EXISTS (
        SELECT 1 FROM pg_tables 
        WHERE schemaname = 'public' 
        AND tablename = information_schema.tables.table_name
    ) as table_exists
FROM information_schema.tables 
WHERE table_schema = 'public'
AND table_type = 'BASE TABLE'
AND table_name IN (
    'profiles', 'classes', 'student_classes', 'assignments', 
    'grades', 'study_sessions', 'ai_chat_history', 'activity_log', 
    'notes', 'user_streaks', 'student_intelligence_profiles', 
    'syllabus_chunks', 'note_folders', 'subscriptions'
)
ORDER BY table_name;

-- Check RLS is enabled on all tables
SELECT 
    tablename,
    relrowsecurity as rls_enabled,
    relforcerowsecurity as rls_forced
FROM pg_tables t
JOIN pg_class c ON c.relname = t.tablename
WHERE t.schemaname = 'public'
AND t.tablename IN (
    'profiles', 'classes', 'student_classes', 'assignments', 
    'grades', 'study_sessions', 'ai_chat_history', 'activity_log', 
    'notes', 'user_streaks'
)
ORDER BY tablename;

-- Check classes table columns
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_name = 'classes'
ORDER BY ordinal_position;

-- Check student_classes foreign keys
SELECT
    tc.constraint_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
AND tc.table_name = 'student_classes';

-- Verify class_code column exists
SELECT 
    EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'classes' AND column_name = 'class_code'
    ) as class_code_exists,
    EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'classes' AND column_name = 'max_students'
    ) as max_students_exists,
    EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'classes' AND column_name = 'current_students'
    ) as current_students_exists,
    EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'classes' AND column_name = 'is_active'
    ) as is_active_exists;
