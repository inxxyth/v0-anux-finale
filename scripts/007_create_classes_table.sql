-- Phase 1: Create classes table for classroom management
-- Supports teacher-created classes with unique join codes

-- Create classes table
CREATE TABLE IF NOT EXISTS public.classes (
    id BIGSERIAL PRIMARY KEY,
    teacher_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    subject TEXT NOT NULL,
    description TEXT,
    class_code VARCHAR(8) UNIQUE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    max_students INTEGER DEFAULT 50,
    current_students INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS for classes table
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for classes table
-- Teachers can view their own classes
CREATE POLICY "Teachers can view their own classes"
    ON public.classes FOR SELECT
    USING (
        auth.uid() = teacher_id AND 
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND user_role = 'teacher'
        )
    );

-- Teachers can create their own classes
CREATE POLICY "Teachers can create their own classes"
    ON public.classes FOR INSERT
    WITH CHECK (
        auth.uid() = teacher_id AND 
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND user_role = 'teacher'
        )
    );

-- Teachers can update their own classes
CREATE POLICY "Teachers can update their own classes"
    ON public.classes FOR UPDATE
    USING (
        auth.uid() = teacher_id AND 
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND user_role = 'teacher'
        )
    );

-- Teachers can delete their own classes
CREATE POLICY "Teachers can delete their own classes"
    ON public.classes FOR DELETE
    USING (
        auth.uid() = teacher_id AND 
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND user_role = 'teacher'
        )
    );

-- Students can view classes they're enrolled in (via student_classes junction)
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

-- Create trigger to update updated_at on classes changes
DROP TRIGGER IF EXISTS update_classes_updated_at ON public.classes;
CREATE TRIGGER update_classes_updated_at
    BEFORE UPDATE ON public.classes
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Function to generate unique class codes
CREATE OR REPLACE FUNCTION public.generate_class_code()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    new_code TEXT;
    code_exists BOOLEAN;
    attempts INTEGER := 0;
    max_attempts INTEGER := 10;
BEGIN
    -- Try to generate a unique code (avoid confusing characters: 0, O, 1, l, I)
    WHILE attempts < max_attempts LOOP
        new_code := upper(
            substr(
                array_to_string(
                    ARRAY[
                        substr('ABCDEFGHJKLMNPQRSTUVWXYZ', floor(random() * 23) + 1, 1),
                        substr('ABCDEFGHJKLMNPQRSTUVWXYZ', floor(random() * 23) + 1, 1),
                        substr('ABCDEFGHJKLMNPQRSTUVWXYZ', floor(random() * 23) + 1, 1),
                        substr('23456789', floor(random() * 7) + 1, 1),
                        substr('23456789', floor(random() * 7) + 1, 1),
                        substr('23456789', floor(random() * 7) + 1, 1)
                    ], ''
                ),
                1, 8
            )
        );
        
        -- Check if code already exists
        SELECT EXISTS(SELECT 1 FROM public.classes WHERE class_code = new_code) INTO code_exists;
        
        IF NOT code_exists THEN
            RETURN new_code;
        END IF;
        
        attempts := attempts + 1;
    END LOOP;
    
    -- If we couldn't generate a unique code, raise an error
    RAISE EXCEPTION 'Could not generate unique class code after % attempts', max_attempts;
END;
$$;

-- Trigger to automatically generate class code on insert
CREATE OR REPLACE FUNCTION public.set_class_code()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF NEW.class_code IS NULL OR NEW.class_code = '' THEN
        NEW.class_code := public.generate_class_code();
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_class_code_trigger ON public.classes;
CREATE TRIGGER set_class_code_trigger
    BEFORE INSERT ON public.classes
    FOR EACH ROW
    EXECUTE FUNCTION public.set_class_code();

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_classes_teacher_id ON public.classes(teacher_id);
CREATE INDEX IF NOT EXISTS idx_classes_class_code ON public.classes(class_code);
CREATE INDEX IF NOT EXISTS idx_classes_is_active ON public.classes(is_active);
