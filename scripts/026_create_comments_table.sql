-- 026_create_comments_table.sql
-- Create comments table for class announcements

-- ==========================================
-- Announcement Comments
-- ==========================================
CREATE TABLE IF NOT EXISTS public.announcement_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    announcement_id UUID NOT NULL REFERENCES public.class_announcements(id) ON DELETE CASCADE,
    author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.announcement_comments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for comments

-- Anyone (teachers and students) who can view the announcement can view comments
CREATE POLICY "Users can view comments for accessible announcements"
    ON public.announcement_comments
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.class_announcements ca
            JOIN public.classes c ON ca.class_id = c.id
            LEFT JOIN public.student_classes sc ON sc.class_id = c.id AND sc.student_id = auth.uid()
            WHERE ca.id = announcement_id 
            AND (
                c.user_id = auth.uid()  -- Teacher of the class
                OR (sc.student_id = auth.uid() AND sc.is_active = true)  -- Enrolled student
            )
        )
    );

-- Teachers and students who can view the announcement can add comments
CREATE POLICY "Users can add comments to accessible announcements"
    ON public.announcement_comments
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.class_announcements ca
            JOIN public.classes c ON ca.class_id = c.id
            LEFT JOIN public.student_classes sc ON sc.class_id = c.id AND sc.student_id = auth.uid()
            WHERE ca.id = announcement_id 
            AND (
                c.user_id = auth.uid()  -- Teacher of the class
                OR (sc.student_id = auth.uid() AND sc.is_active = true)  -- Enrolled student
            )
        )
    );

-- Users can edit their own comments
CREATE POLICY "Users can edit their own comments"
    ON public.announcement_comments
    FOR UPDATE
    USING (author_id = auth.uid())
    WITH CHECK (author_id = auth.uid());

-- Users can delete their own comments
CREATE POLICY "Users can delete their own comments"
    ON public.announcement_comments
    FOR DELETE
    USING (author_id = auth.uid());

-- Indexes for comments
CREATE INDEX IF NOT EXISTS idx_comments_announcement_id ON public.announcement_comments(announcement_id);
CREATE INDEX IF NOT EXISTS idx_comments_author_id ON public.announcement_comments(author_id);
CREATE INDEX IF NOT EXISTS idx_comments_created_at ON public.announcement_comments(created_at DESC);

-- Verify table created
SELECT 'announcement_comments table created successfully' as status;
