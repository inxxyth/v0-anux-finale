-- Phase 1: Create student_classes junction table
-- Manages many-to-many relationship between students and classes

-- Create student_classes junction table
CREATE TABLE IF NOT EXISTS public.student_classes (
    id BIGSERIAL PRIMARY KEY,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    class_id BIGINT NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT TRUE,
    UNIQUE(student_id, class_id) -- Prevent duplicate enrollments
);

-- Enable RLS for student_classes table
ALTER TABLE public.student_classes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for student_classes table
-- Students can view their own class enrollments
CREATE POLICY "Students can view their own enrollments"
    ON public.student_classes FOR SELECT
    USING (
        auth.uid() = student_id AND 
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND user_role = 'student'
        )
    );

-- Students can enroll themselves in classes
CREATE POLICY "Students can enroll in classes"
    ON public.student_classes FOR INSERT
    WITH CHECK (
        auth.uid() = student_id AND 
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND user_role = 'student'
        )
    );

-- Students can update their own enrollment status (leave class)
CREATE POLICY "Students can update their own enrollments"
    ON public.student_classes FOR UPDATE
    USING (
        auth.uid() = student_id AND 
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND user_role = 'student'
        )
    );

-- Students can delete their own enrollments
CREATE POLICY "Students can delete their own enrollments"
    ON public.student_classes FOR DELETE
    USING (
        auth.uid() = student_id AND 
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND user_role = 'student'
        )
    );

-- Teachers can view students in their classes
CREATE POLICY "Teachers can view students in their classes"
    ON public.student_classes FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = class_id 
            AND c.teacher_id = auth.uid()
            AND EXISTS (
                SELECT 1 FROM public.profiles 
                WHERE id = auth.uid() AND user_role = 'teacher'
            )
        )
    );

-- Teachers can remove students from their classes
CREATE POLICY "Teachers can remove students from their classes"
    ON public.student_classes FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = class_id 
            AND c.teacher_id = auth.uid()
            AND EXISTS (
                SELECT 1 FROM public.profiles 
                WHERE id = auth.uid() AND user_role = 'teacher'
            )
        )
    );

-- Function to update class student count when enrollment changes
CREATE OR REPLACE FUNCTION public.update_class_student_count()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
        -- Update student count for the class
        UPDATE public.classes 
        SET current_students = (
            SELECT COUNT(*) 
            FROM public.student_classes 
            WHERE class_id = COALESCE(NEW.class_id, OLD.class_id) 
            AND is_active = TRUE
        )
        WHERE id = COALESCE(NEW.class_id, OLD.class_id);
        
        RETURN COALESCE(NEW, OLD);
    ELSIF TG_OP = 'DELETE' THEN
        -- Update student count for the class
        UPDATE public.classes 
        SET current_students = (
            SELECT COUNT(*) 
            FROM public.student_classes 
            WHERE class_id = OLD.class_id 
            AND is_active = TRUE
        )
        WHERE id = OLD.class_id;
        
        RETURN OLD;
    END IF;
    
    RETURN NULL;
END;
$$;

-- Create triggers to update class student counts
DROP TRIGGER IF EXISTS update_class_student_count_insert ON public.student_classes;
CREATE TRIGGER update_class_student_count_insert
    AFTER INSERT ON public.student_classes
    FOR EACH ROW
    EXECUTE FUNCTION public.update_class_student_count();

DROP TRIGGER IF EXISTS update_class_student_count_update ON public.student_classes;
CREATE TRIGGER update_class_student_count_update
    AFTER UPDATE ON public.student_classes
    FOR EACH ROW
    EXECUTE FUNCTION public.update_class_student_count();

DROP TRIGGER IF EXISTS update_class_student_count_delete ON public.student_classes;
CREATE TRIGGER update_class_student_count_delete
    AFTER DELETE ON public.student_classes
    FOR EACH ROW
    EXECUTE FUNCTION public.update_class_student_count();

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_student_classes_student_id ON public.student_classes(student_id);
CREATE INDEX IF NOT EXISTS idx_student_classes_class_id ON public.student_classes(class_id);
CREATE INDEX IF NOT EXISTS idx_student_classes_joined_at ON public.student_classes(joined_at);
CREATE INDEX IF NOT EXISTS idx_student_classes_is_active ON public.student_classes(is_active);

-- Composite index for common queries
CREATE INDEX IF NOT EXISTS idx_student_classes_student_class ON public.student_classes(student_id, class_id);
