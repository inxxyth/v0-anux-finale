-- 021_emergency_rls_fix.sql
-- EMERGENCY: Complete RLS reset to fix infinite recursion
-- Run this in Supabase SQL Editor immediately

-- ==========================================
-- STEP 1: DISABLE RLS TEMPORARILY (to allow operations)
-- ==========================================
ALTER TABLE public.classes DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_classes DISABLE ROW LEVEL SECURITY;

-- ==========================================
-- STEP 2: DROP ALL EXISTING POLICIES
-- ==========================================
DROP POLICY IF EXISTS "Users can view own classes" ON public.classes;
DROP POLICY IF EXISTS "Teachers can view own classes" ON public.classes;
DROP POLICY IF EXISTS "Students can view enrolled classes" ON public.classes;
DROP POLICY IF EXISTS "Anyone can view active classes for joining" ON public.classes;
DROP POLICY IF EXISTS "Teachers can create classes" ON public.classes;
DROP POLICY IF EXISTS "Teachers can update own classes" ON public.classes;
DROP POLICY IF EXISTS "Teachers can delete own classes" ON public.classes;
DROP POLICY IF EXISTS "Users can create classes" ON public.classes;
DROP POLICY IF EXISTS "Users can update own classes" ON public.classes;
DROP POLICY IF EXISTS "Users can delete own classes" ON public.classes;
DROP POLICY IF EXISTS "Enable all for authenticated" ON public.classes;
DROP POLICY IF EXISTS "Teachers select own classes" ON public.classes;
DROP POLICY IF EXISTS "Anyone can view active classes" ON public.classes;
DROP POLICY IF EXISTS "Teachers insert own classes" ON public.classes;
DROP POLICY IF EXISTS "Teachers update own classes" ON public.classes;
DROP POLICY IF EXISTS "Teachers delete own classes" ON public.classes;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON public.classes;
DROP POLICY IF EXISTS "Enable select for authenticated users only" ON public.classes;

-- Drop student_classes policies
DROP POLICY IF EXISTS "Students can view own enrollments" ON public.student_classes;
DROP POLICY IF EXISTS "Teachers can view class enrollments" ON public.student_classes;
DROP POLICY IF EXISTS "Students can join classes" ON public.student_classes;
DROP POLICY IF EXISTS "Teachers can manage class enrollments" ON public.student_classes;
DROP POLICY IF EXISTS "Students view own enrollments" ON public.student_classes;
DROP POLICY IF EXISTS "Students insert own enrollments" ON public.student_classes;
DROP POLICY IF EXISTS "Students update own enrollments" ON public.student_classes;
DROP POLICY IF EXISTS "Teachers view class enrollments" ON public.student_classes;
DROP POLICY IF EXISTS "Teachers manage class enrollments" ON public.student_classes;

-- ==========================================
-- STEP 3: RE-ENABLE RLS
-- ==========================================
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_classes ENABLE ROW LEVEL SECURITY;

-- ==========================================
-- STEP 4: CREATE SIMPLE, NON-RECURSIVE POLICIES FOR CLASSES
-- ==========================================

-- Policy 1: Allow authenticated users to SELECT any active class (for joining)
-- This is safe because we're not checking ownership through a subquery
CREATE POLICY "select_active_classes"
    ON public.classes
    FOR SELECT
    TO authenticated
    USING (is_active = true);

-- Policy 2: Allow authenticated users to SELECT their own classes (where they are the teacher)
-- Direct uid comparison, no subqueries
CREATE POLICY "select_own_classes"
    ON public.classes
    FOR SELECT
    TO authenticated
    USING (user_id = auth.uid());

-- Policy 3: Allow authenticated users to INSERT their own classes
CREATE POLICY "insert_own_classes"
    ON public.classes
    FOR INSERT
    TO authenticated
    WITH CHECK (user_id = auth.uid());

-- Policy 4: Allow authenticated users to UPDATE their own classes
CREATE POLICY "update_own_classes"
    ON public.classes
    FOR UPDATE
    TO authenticated
    USING (user_id = auth.uid());

-- Policy 5: Allow authenticated users to DELETE their own classes
CREATE POLICY "delete_own_classes"
    ON public.classes
    FOR DELETE
    TO authenticated
    USING (user_id = auth.uid());

-- ==========================================
-- STEP 5: CREATE SIMPLE POLICIES FOR STUDENT_CLASSES
-- ==========================================

-- Policy 1: Students can view their own enrollments
CREATE POLICY "select_own_enrollments"
    ON public.student_classes
    FOR SELECT
    TO authenticated
    USING (student_id = auth.uid());

-- Policy 2: Students can insert their own enrollments (join classes)
CREATE POLICY "insert_own_enrollments"
    ON public.student_classes
    FOR INSERT
    TO authenticated
    WITH CHECK (student_id = auth.uid());

-- Policy 3: Students can update their own enrollments
CREATE POLICY "update_own_enrollments"
    ON public.student_classes
    FOR UPDATE
    TO authenticated
    USING (student_id = auth.uid());

-- Policy 4: Students can delete their own enrollments (leave classes)
CREATE POLICY "delete_own_enrollments"
    ON public.student_classes
    FOR DELETE
    TO authenticated
    USING (student_id = auth.uid());

-- ==========================================
-- STEP 6: VERIFY POLICIES
-- ==========================================
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual IS NOT NULL as has_qual
FROM pg_policies 
WHERE schemaname = 'public' 
AND tablename IN ('classes', 'student_classes')
ORDER BY tablename, policyname;
