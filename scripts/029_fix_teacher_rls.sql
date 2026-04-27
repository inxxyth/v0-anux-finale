-- 029_fix_teacher_rls.sql
-- Fix RLS policy so teachers can see students in their classes

-- ==========================================
-- Drop existing teacher policies
-- ==========================================
DROP POLICY IF EXISTS "Teachers can view students in their classes" ON public.student_classes;
DROP POLICY IF EXISTS "Teachers can remove students from their classes" ON public.student_classes;

-- ==========================================
-- Fixed policy: Teachers can view students in their classes
-- Using a more reliable check
-- ==========================================
CREATE POLICY "Teachers can view students in their classes"
    ON public.student_classes FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = student_classes.class_id 
            AND c.user_id = auth.uid()
        )
    );

-- ==========================================
-- Fixed policy: Teachers can remove students from their classes
-- ==========================================
CREATE POLICY "Teachers can remove students from their classes"
    ON public.student_classes FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = student_classes.class_id 
            AND c.user_id = auth.uid()
        )
    );

-- ==========================================
-- Also verify the classes table has correct user_id
-- ==========================================
-- Check if any classes have NULL user_id (shouldn't happen but let's be safe)
UPDATE public.classes 
SET user_id = auth.uid()
WHERE user_id IS NULL;

-- ==========================================
-- Verify the policies work
-- ==========================================
SELECT 
  'RLS policies updated' as status,
  (SELECT COUNT(*) FROM public.student_classes) as total_student_classes,
  (SELECT COUNT(*) FROM public.classes WHERE user_id = auth.uid()) as your_classes;
