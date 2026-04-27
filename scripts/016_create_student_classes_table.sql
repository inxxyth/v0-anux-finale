-- 016_create_student_classes_table.sql
-- Create student_classes junction table and fix RLS policies

-- ==========================================
-- Create student_classes table
-- ==========================================
CREATE TABLE IF NOT EXISTS public.student_classes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT TRUE,
    UNIQUE(student_id, class_id)
);

-- Enable RLS
ALTER TABLE public.student_classes ENABLE ROW LEVEL SECURITY;

-- ==========================================
-- RLS Policies for student_classes
-- ==========================================

-- Drop existing policies
DROP POLICY IF EXISTS "Students can view their own enrollments" ON public.student_classes;
DROP POLICY IF EXISTS "Students can enroll in classes" ON public.student_classes;
DROP POLICY IF EXISTS "Students can update their own enrollments" ON public.student_classes;
DROP POLICY IF EXISTS "Students can delete their own enrollments" ON public.student_classes;
DROP POLICY IF EXISTS "Teachers can view students in their classes" ON public.student_classes;
DROP POLICY IF EXISTS "Teachers can remove students from their classes" ON public.student_classes;

-- Students can view their own enrollments
CREATE POLICY "Students can view their own enrollments"
    ON public.student_classes FOR SELECT
    USING (auth.uid() = student_id);

-- Students can enroll themselves in classes
CREATE POLICY "Students can enroll in classes"
    ON public.student_classes FOR INSERT
    WITH CHECK (auth.uid() = student_id);

-- Students can leave classes
CREATE POLICY "Students can delete their own enrollments"
    ON public.student_classes FOR DELETE
    USING (auth.uid() = student_id);

-- Teachers can view students in their classes (using user_id not teacher_id)
CREATE POLICY "Teachers can view students in their classes"
    ON public.student_classes FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = class_id 
            AND c.user_id = auth.uid()
        )
    );

-- Teachers can remove students from their classes
CREATE POLICY "Teachers can remove students from their classes"
    ON public.student_classes FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = class_id 
            AND c.user_id = auth.uid()
        )
    );

-- ==========================================
-- Indexes for performance
-- ==========================================
CREATE INDEX IF NOT EXISTS idx_student_classes_student_id ON public.student_classes(student_id);
CREATE INDEX IF NOT EXISTS idx_student_classes_class_id ON public.student_classes(class_id);
CREATE INDEX IF NOT EXISTS idx_student_classes_is_active ON public.student_classes(is_active);

-- Verify
SELECT 'student_classes table created' as status;
 
