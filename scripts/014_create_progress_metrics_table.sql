-- Progress Metrics Table for learning progress with skill areas and mastery levels
-- This replaces hardcoded progress metrics with real learning analytics

CREATE TABLE IF NOT EXISTS public.progress_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    subject TEXT NOT NULL,
    skill_area TEXT NOT NULL,
    current_level NUMERIC(3,2) DEFAULT 0 CHECK (current_level >= 0 AND current_level <= 100),
    target_level NUMERIC(3,2) DEFAULT 100 CHECK (target_level > 0 AND target_level <= 100),
    mastery_level TEXT GENERATED ALWAYS AS (
        CASE 
            WHEN current_level >= 90 THEN 'expert'
            WHEN current_level >= 75 THEN 'advanced'
            WHEN current_level >= 60 THEN 'intermediate'
            WHEN current_level >= 40 THEN 'beginner'
            ELSE 'novice'
        END
    ) STORED,
    progress_percentage NUMERIC(5,2) GENERATED ALWAYS AS ((current_level / target_level) * 100) STORED,
    total_practice_time_minutes INTEGER DEFAULT 0,
    sessions_completed INTEGER DEFAULT 0,
    last_practiced_at TIMESTAMP WITH TIME ZONE,
    streak_days INTEGER DEFAULT 0,
    longest_streak_days INTEGER DEFAULT 0,
    next_milestone_level NUMERIC(3,2),
    estimated_completion_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure one progress record per user per subject per skill area
    UNIQUE(user_id, subject, skill_area)
);

-- Enable RLS
ALTER TABLE public.progress_metrics ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own progress metrics"
    ON public.progress_metrics FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own progress metrics"
    ON public.progress_metrics FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own progress metrics"
    ON public.progress_metrics FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Teachers can view progress for their classes"
    ON public.progress_metrics FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.student_classes sc
            JOIN public.classes c ON sc.class_id = c.id
            WHERE sc.student_id = public.progress_metrics.user_id
            AND c.teacher_id = auth.uid()
        )
    );

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_progress_metrics_user_id ON public.progress_metrics(user_id);
CREATE INDEX IF NOT EXISTS idx_progress_metrics_subject ON public.progress_metrics(subject);
CREATE INDEX IF NOT EXISTS idx_progress_metrics_skill_area ON public.progress_metrics(skill_area);
CREATE INDEX IF NOT EXISTS idx_progress_metrics_mastery_level ON public.progress_metrics(mastery_level);
CREATE INDEX IF NOT EXISTS idx_progress_metrics_updated_at ON public.progress_metrics(updated_at);

-- Trigger to update updated_at and calculate next milestone
CREATE OR REPLACE FUNCTION public.update_progress_metrics_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    
    -- Calculate next milestone (next 25% increment)
    NEW.next_milestone_level = CEIL(NEW.current_level / 25) * 25;
    IF NEW.next_milestone_level <= NEW.current_level THEN
        NEW.next_milestone_level = NEW.next_milestone_level + 25;
    END IF;
    
    -- Estimate completion date based on recent progress rate
    IF NEW.current_level > 0 AND NEW.sessions_completed > 1 THEN
        -- Simple estimation: (target - current) / average progress per session
        DECLARE
            avg_progress_per_session NUMERIC;
            sessions_needed INTEGER;
            days_to_completion INTEGER;
        BEGIN
            avg_progress_per_session := NEW.current_level / NEW.sessions_completed;
            IF avg_progress_per_session > 0 THEN
                sessions_needed := CEIL((NEW.target_level - NEW.current_level) / avg_progress_per_session);
                days_to_completion := sessions_needed * 2; -- Assuming 1 session every 2 days
                NEW.estimated_completion_date := CURRENT_DATE + days_to_completion;
            END IF;
        END;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_progress_metrics_updated_at_trigger ON public.progress_metrics;
CREATE TRIGGER update_progress_metrics_updated_at_trigger
    BEFORE UPDATE ON public.progress_metrics
    FOR EACH ROW
    EXECUTE FUNCTION public.update_progress_metrics_updated_at();

-- Function to update progress after a study session
CREATE OR REPLACE FUNCTION public.update_progress_after_session(
    p_user_id UUID,
    p_subject TEXT,
    p_skill_area TEXT,
    p_session_duration_minutes INTEGER,
    p_performance_score NUMERIC DEFAULT NULL
)
RETURNS VOID AS $$
DECLARE
    progress_record RECORD;
    level_increment NUMERIC;
BEGIN
    -- Get or create progress record
    SELECT * INTO progress_record
    FROM public.progress_metrics
    WHERE user_id = p_user_id AND subject = p_subject AND skill_area = p_skill_area;
    
    IF NOT FOUND THEN
        INSERT INTO public.progress_metrics (
            user_id, subject, skill_area, current_level, 
            total_practice_time_minutes, sessions_completed, last_practiced_at
        ) VALUES (
            p_user_id, p_subject, p_skill_area, 
            COALESCE(p_performance_score, 10), -- Start with small progress if no score
            p_session_duration_minutes, 1, NOW()
        );
    ELSE
        -- Calculate level increment based on session duration and performance
        IF p_performance_score IS NOT NULL THEN
            level_increment := (p_performance_score / 100) * (p_session_duration_minutes / 60.0) * 5;
        ELSE
            level_increment := (p_session_duration_minutes / 60.0) * 2; -- Default progress rate
        END IF;
        
        UPDATE public.progress_metrics SET
            current_level = LEAST(current_level + level_increment, target_level),
            total_practice_time_minutes = total_practice_time_minutes + p_session_duration_minutes,
            sessions_completed = sessions_completed + 1,
            last_practiced_at = NOW()
        WHERE user_id = p_user_id AND subject = p_subject AND skill_area = p_skill_area;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
