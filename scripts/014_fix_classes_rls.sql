-- 014_fix_classes_rls.sql
-- Fix RLS policies to use correct column name (user_id instead of teacher_id)
-- Also allow students to lookup classes by code for joining

-- Drop existing teacher policies (they reference teacher_id which doesn't exist)
DROP POLICY IF EXISTS "Teachers can view their own classes" ON public.classes;
DROP POLICY IF EXISTS "Teachers can create their own classes" ON public.classes;
DROP POLICY IF EXISTS "Teachers can update their own classes" ON public.classes;
DROP POLICY IF EXISTS "Teachers can delete their own classes" ON public.classes;

-- Create corrected policies using user_id
-- Teachers can view their own classes
CREATE POLICY "Teachers can view their own classes"
    ON public.classes FOR SELECT
    USING (
        auth.uid() = user_id AND 
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND user_role = 'teacher'
        )
    );

-- Teachers can create their own classes
CREATE POLICY "Teachers can create their own classes"
    ON public.classes FOR INSERT
    WITH CHECK (
        auth.uid() = user_id AND 
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND user_role = 'teacher'
        )
    );

-- Teachers can update their own classes
CREATE POLICY "Teachers can update their own classes"
    ON public.classes FOR UPDATE
    USING (
        auth.uid() = user_id AND 
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND user_role = 'teacher'
        )
    );

-- Teachers can delete their own classes
CREATE POLICY "Teachers can delete their own classes"
    ON public.classes FOR DELETE
    USING (
        auth.uid() = user_id AND 
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND user_role = 'teacher'
        )
    );

-- Students can view enrolled classes (already exists but let's make sure)
DROP POLICY IF EXISTS "Students can view enrolled classes" ON public.classes;
CREATE POLICY "Students can view enrolled classes"
    ON public.classes FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.student_classes sc
            WHERE sc.class_id = public.classes.id 
            AND sc.student_id = auth.uid()
            AND EXISTS (
                SELECT 1 FROM public.profiles 
                WHERE id = auth.uid() AND user_role = 'student'
            )
        )
    );

-- IMPORTANT: Allow anyone to view active classes for joining (by class_code)
-- This is needed so students can lookup a class before joining
DROP POLICY IF EXISTS "Anyone can view active classes for joining" ON public.classes;
CREATE POLICY "Anyone can view active classes for joining"
    ON public.classes FOR SELECT
    USING (
        is_active = true
    );

-- Verify policies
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
WHERE tablename = 'classes'
ORDER BY policyname;
