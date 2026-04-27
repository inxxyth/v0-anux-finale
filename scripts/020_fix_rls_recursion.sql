-- 020_fix_rls_recursion.sql
-- Fix infinite recursion in RLS policies by rewriting them without circular references

-- ==========================================
-- DROP ALL EXISTING POLICIES ON CLASSES
-- ==========================================
DROP POLICY IF EXISTS "Users can view own classes" ON public.classes;
DROP POLICY IF EXISTS "Teachers can view own classes" ON public.classes;
DROP POLICY IF EXISTS "Students can view enrolled classes" ON public.classes;
DROP POLICY IF EXISTS "Anyone can view active classes for joining" ON public.classes;
DROP POLICY IF EXISTS "Teachers can create classes" ON public.classes;
DROP POLICY IF EXISTS "Teachers can update own classes" ON public.classes;
DROP POLICY IF EXISTS "Teachers can delete own classes" ON public.classes;

-- ==========================================
-- DROP POLICIES ON STUDENT_CLASSES (might have recursion too)
-- ==========================================
DROP POLICY IF EXISTS "Students can view own enrollments" ON public.student_classes;
DROP POLICY IF EXISTS "Teachers can view class enrollments" ON public.student_classes;
DROP POLICY IF EXISTS "Students can join classes" ON public.student_classes;
DROP POLICY IF EXISTS "Teachers can manage class enrollments" ON public.student_classes;

-- ==========================================
-- REWRITE CLASSES POLICIES WITHOUT RECURSION
-- Using direct auth.uid() checks instead of subqueries where possible
-- ==========================================

-- Policy 1: Teachers can SELECT their own classes (direct check, no subquery)
CREATE POLICY "Teachers select own classes" 
    ON public.classes FOR SELECT 
    TO authenticated
    USING (user_id = auth.uid());

-- Policy 2: Anyone can SELECT active classes (for joining - simple condition)
CREATE POLICY "Anyone can view active classes" 
    ON public.classes FOR SELECT 
    TO anon, authenticated
    USING (is_active = true);

-- Policy 3: Teachers can INSERT their own classes (direct check)
CREATE POLICY "Teachers insert own classes" 
    ON public.classes FOR INSERT 
    TO authenticated
    WITH CHECK (user_id = auth.uid());

-- Policy 4: Teachers can UPDATE their own classes (direct check)
CREATE POLICY "Teachers update own classes" 
    ON public.classes FOR UPDATE 
    TO authenticated
    USING (user_id = auth.uid());

-- Policy 5: Teachers can DELETE their own classes (direct check)
CREATE POLICY "Teachers delete own classes" 
    ON public.classes FOR DELETE 
    TO authenticated
    USING (user_id = auth.uid());

-- ==========================================
-- REWRITE STUDENT_CLASSES POLICIES WITHOUT RECURSION
-- ==========================================

-- Policy 1: Students can view their own enrollments (direct check)
CREATE POLICY "Students view own enrollments" 
    ON public.student_classes FOR SELECT 
    TO authenticated
    USING (student_id = auth.uid());

-- Policy 2: Students can insert their own enrollments (joining classes)
CREATE POLICY "Students can join classes" 
    ON public.student_classes FOR INSERT 
    TO authenticated
    WITH CHECK (student_id = auth.uid());

-- Policy 3: Students can update their own enrollments (e.g., leave class)
CREATE POLICY "Students update own enrollments" 
    ON public.student_classes FOR UPDATE 
    TO authenticated
    USING (student_id = auth.uid());

-- ==========================================
-- CREATE SEPARATE POLICY FOR TEACHERS TO VIEW ENROLLMENTS
-- Using a view or function to avoid direct recursion
-- ==========================================

-- First, create a function to check if user is teacher of a class
CREATE OR REPLACE FUNCTION public.is_teacher_of_class(p_class_id UUID, p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.classes 
        WHERE id = p_class_id AND user_id = p_user_id
    );
$$;

-- Policy: Teachers can view enrollments for classes they teach
-- Using the function instead of direct subquery to avoid recursion
CREATE POLICY "Teachers view class enrollments" 
    ON public.student_classes FOR SELECT 
    TO authenticated
    USING (public.is_teacher_of_class(class_id, auth.uid()));

-- Policy: Teachers can manage enrollments for classes they teach
CREATE POLICY "Teachers manage class enrollments" 
    ON public.student_classes FOR ALL 
    TO authenticated
    USING (public.is_teacher_of_class(class_id, auth.uid()));

-- ==========================================
-- VERIFY POLICIES
-- ==========================================
SELECT 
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

-- ==========================================
-- TEST THE FIX
-- ==========================================
-- This should now work without infinite recursion:
-- INSERT INTO public.classes (name, subject, description, user_id, class_code, is_active)
-- VALUES ('Test Class', 'Math', 'Test', auth.uid(), 'TEST123', true);
