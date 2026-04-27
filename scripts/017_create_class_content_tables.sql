-- 017_create_class_content_tables.sql
-- Create tables for class announcements and resources

-- ==========================================
-- Class Announcements (Stream posts)
-- ==========================================
CREATE TABLE IF NOT EXISTS public.class_announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    author_id UUID NOT NULL REFERENCES public.profiles(id),
    title TEXT,
    content TEXT NOT NULL,
    is_pinned BOOLEAN DEFAULT FALSE,
    is_ai_generated BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.class_announcements ENABLE ROW LEVEL SECURITY;

-- RLS Policies for announcements
DROP POLICY IF EXISTS "Teachers can manage class announcements" ON public.class_announcements;
DROP POLICY IF EXISTS "Students can view class announcements" ON public.class_announcements;

-- Teachers can CRUD announcements for their classes
CREATE POLICY "Teachers can manage class announcements"
    ON public.class_announcements
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = class_id AND c.user_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = class_id AND c.user_id = auth.uid()
        )
    );

-- Students can view announcements for enrolled classes
CREATE POLICY "Students can view class announcements"
    ON public.class_announcements
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.student_classes sc
            WHERE sc.class_id = class_id AND sc.student_id = auth.uid() AND sc.is_active = true
        )
    );

-- Indexes for announcements
CREATE INDEX IF NOT EXISTS idx_announcements_class_id ON public.class_announcements(class_id);
CREATE INDEX IF NOT EXISTS idx_announcements_created_at ON public.class_announcements(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_announcements_pinned ON public.class_announcements(is_pinned) WHERE is_pinned = true;

-- ==========================================
-- Class Resources (Files & Links)
-- ==========================================
CREATE TABLE IF NOT EXISTS public.class_resources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    uploaded_by UUID NOT NULL REFERENCES public.profiles(id),
    title TEXT NOT NULL,
    file_url TEXT,
    file_type TEXT CHECK (file_type IN ('pdf', 'slide', 'doc', 'link', 'video', 'image', 'other')),
    description TEXT,
    is_ai_summarized BOOLEAN DEFAULT FALSE,
    ai_summary TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.class_resources ENABLE ROW LEVEL SECURITY;

-- RLS Policies for resources
DROP POLICY IF EXISTS "Teachers can manage class resources" ON public.class_resources;
DROP POLICY IF EXISTS "Students can view class resources" ON public.class_resources;

-- Teachers can CRUD resources for their classes
CREATE POLICY "Teachers can manage class resources"
    ON public.class_resources
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = class_id AND c.user_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.classes c
            WHERE c.id = class_id AND c.user_id = auth.uid()
        )
    );

-- Students can view resources for enrolled classes
CREATE POLICY "Students can view class resources"
    ON public.class_resources
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.student_classes sc
            WHERE sc.class_id = class_id AND sc.student_id = auth.uid() AND sc.is_active = true
        )
    );

-- Indexes for resources
CREATE INDEX IF NOT EXISTS idx_resources_class_id ON public.class_resources(class_id);
CREATE INDEX IF NOT EXISTS idx_resources_file_type ON public.class_resources(file_type);
CREATE INDEX IF NOT EXISTS idx_resources_created_at ON public.class_resources(created_at DESC);

-- ==========================================
-- Verify tables created
-- ==========================================
SELECT 
    'Tables created successfully' as status,
    (SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'class_announcements') as announcements_table,
    (SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'class_resources') as resources_table;
