-- Assignments Table for real assignment data and due dates
-- This replaces hardcoded assignment information

CREATE TABLE IF NOT EXISTS public.assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id BIGINT NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    assignment_type TEXT NOT NULL CHECK (assignment_type IN ('homework', 'quiz', 'test', 'project', 'essay')),
    max_points INTEGER NOT NULL DEFAULT 100 CHECK (max_points > 0),
    due_date TIMESTAMP WITH TIME ZONE NOT NULL,
    is_published BOOLEAN DEFAULT TRUE,
    allow_late_submission BOOLEAN DEFAULT TRUE,
    late_penalty_percent INTEGER DEFAULT 10 CHECK (late_penalty_percent >= 0 AND late_penalty_percent <= 100),
    estimated_duration_minutes INTEGER,
    created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Teachers can view their class assignments"
    ON public.assignments FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = public.assignments.class_id
            AND c.teacher_id = auth.uid()
        )
    );

CREATE POLICY "Students can view enrolled class assignments"
    ON public.assignments FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.student_classes sc
            WHERE sc.class_id = public.assignments.class_id
            AND sc.student_id = auth.uid()
        )
    );

CREATE POLICY "Teachers can create assignments for their classes"
    ON public.assignments FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = class_id
            AND c.teacher_id = auth.uid()
        )
    );

CREATE POLICY "Teachers can update their class assignments"
    ON public.assignments FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = class_id
            AND c.teacher_id = auth.uid()
        )
    );

CREATE POLICY "Teachers can delete their class assignments"
    ON public.assignments FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = class_id
            AND c.teacher_id = auth.uid()
        )
    );

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_assignments_class_id ON public.assignments(class_id);
CREATE INDEX IF NOT EXISTS idx_assignments_due_date ON public.assignments(due_date);
CREATE INDEX IF NOT EXISTS idx_assignments_created_by ON public.assignments(created_by);
CREATE INDEX IF NOT EXISTS idx_assignments_is_published ON public.assignments(is_published);

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION public.update_assignments_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_assignments_updated_at_trigger ON public.assignments;
CREATE TRIGGER update_assignments_updated_at_trigger
    BEFORE UPDATE ON public.assignments
    FOR EACH ROW
    EXECUTE FUNCTION public.update_assignments_updated_at();
