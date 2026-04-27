-- 022_create_attachments_table.sql
-- Create attachments table for file uploads

-- Create the attachments table
CREATE TABLE IF NOT EXISTS public.attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL CHECK (entity_type IN ('announcement', 'assignment', 'submission')),
  entity_id UUID NOT NULL,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT,
  file_size INTEGER,
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.attachments ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for attachments
-- Users can view attachments for entities they have access to
CREATE POLICY "Users can view attachments for accessible entities"
  ON public.attachments FOR SELECT
  TO authenticated
  USING (
    -- Can view if uploaded by self
    uploaded_by = auth.uid()
    OR
    -- Can view if entity is announcement in a class they're in
    EXISTS (
      SELECT 1 FROM public.class_announcements ca
      JOIN public.classes c ON ca.class_id = c.id
      LEFT JOIN public.student_classes sc ON c.id = sc.class_id AND sc.student_id = auth.uid()
      WHERE ca.id = entity_id AND entity_type = 'announcement'
      AND (c.user_id = auth.uid() OR sc.student_id = auth.uid())
    )
  );

-- Users can insert their own attachments
CREATE POLICY "Users can insert own attachments"
  ON public.attachments FOR INSERT
  TO authenticated
  WITH CHECK (uploaded_by = auth.uid());

-- Users can delete their own attachments
CREATE POLICY "Users can delete own attachments"
  ON public.attachments FOR DELETE
  TO authenticated
  USING (uploaded_by = auth.uid());

-- Create indexes for common queries
CREATE INDEX idx_attachments_entity ON public.attachments(entity_type, entity_id);
CREATE INDEX idx_attachments_uploaded_by ON public.attachments(uploaded_by);

-- Add updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_attachments_updated_at
  BEFORE UPDATE ON public.attachments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Verify creation
SELECT 
  'attachments table created' as status,
  COUNT(*) as column_count
FROM information_schema.columns 
WHERE table_name = 'attachments' AND table_schema = 'public';
