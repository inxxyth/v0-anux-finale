-- Grades Table for actual grade records
-- This replaces hardcoded grade data with real student performance

CREATE TABLE IF NOT EXISTS public.grades (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assignment_id UUID NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    score NUMERIC(5,2) NOT NULL CHECK (score >= 0 AND score <= 100),
    max_points INTEGER NOT NULL,
    percentage NUMERIC(5,2) GENERATED ALWAYS AS ((score / max_points) * 100) STORED,
    letter_grade TEXT GENERATED ALWAYS AS (
        CASE 
            WHEN (score / max_points) * 100 >= 97 THEN 'A+'
            WHEN (score / max_points) * 100 >= 93 THEN 'A'
            WHEN (score / max_points) * 100 >= 90 THEN 'A-'
            WHEN (score / max_points) * 100 >= 87 THEN 'B+'
            WHEN (score / max_points) * 100 >= 83 THEN 'B'
            WHEN (score / max_points) * 100 >= 80 THEN 'B-'
            WHEN (score / max_points) * 100 >= 77 THEN 'C+'
            WHEN (score / max_points) * 100 >= 73 THEN 'C'
            WHEN (score / max_points) * 100 >= 70 THEN 'C-'
            WHEN (score / max_points) * 100 >= 67 THEN 'D+'
            WHEN (score / max_points) * 100 >= 63 THEN 'D'
            WHEN (score / max_points) * 100 >= 60 THEN 'D-'
            ELSE 'F'
        END
    ) STORED,
    feedback TEXT,
    graded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    graded_at TIMESTAMP WITH TIME ZONE,
    is_late BOOLEAN DEFAULT FALSE,
    late_penalty_applied INTEGER DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'graded' CHECK (status IN ('graded', 'pending', 'missing', 'excused')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure one grade per student per assignment
    UNIQUE(assignment_id, student_id)
);

-- Enable RLS
ALTER TABLE public.grades ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Students can view their own grades"
    ON public.grades FOR SELECT
    USING (auth.uid() = student_id);

CREATE POLICY "Teachers can view grades for their classes"
    ON public.grades FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.assignments a
            JOIN public.classes c ON a.class_id = c.id
            WHERE a.id = public.grades.assignment_id
            AND c.teacher_id = auth.uid()
        )
    );

CREATE POLICY "Teachers can create grades for their classes"
    ON public.grades FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.assignments a
            JOIN public.classes c ON a.class_id = c.id
            WHERE a.id = assignment_id
            AND c.teacher_id = auth.uid()
        )
    );

CREATE POLICY "Teachers can update grades for their classes"
    ON public.grades FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.assignments a
            JOIN public.classes c ON a.class_id = c.id
            WHERE a.id = assignment_id
            AND c.teacher_id = auth.uid()
        )
    );

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_grades_assignment_id ON public.grades(assignment_id);
CREATE INDEX IF NOT EXISTS idx_grades_student_id ON public.grades(student_id);
CREATE INDEX IF NOT EXISTS idx_grades_status ON public.grades(status);
CREATE INDEX IF NOT EXISTS idx_grades_graded_at ON public.grades(graded_at);

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION public.update_grades_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_grades_updated_at_trigger ON public.grades;
CREATE TRIGGER update_grades_updated_at_trigger
    BEFORE UPDATE ON public.grades
    FOR EACH ROW
    EXECUTE FUNCTION public.update_grades_updated_at();
