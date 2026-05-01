-- Folders + notes for Anux Learning dashboard
-- Run in Supabase SQL editor after prior migrations

-- Drop existing tables if they exist to ensure clean schema
DROP TABLE IF EXISTS public.notes CASCADE;
DROP TABLE IF EXISTS public.note_folders CASCADE;

CREATE TABLE public.note_folders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#2563eb',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  folder_id UUID REFERENCES public.note_folders (id) ON DELETE SET NULL,
  subject TEXT,
  tags TEXT[] NOT NULL DEFAULT '{}',
  is_starred BOOLEAN NOT NULL DEFAULT FALSE,
  linked_class TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS notes_user_id_idx ON public.notes (user_id);
CREATE INDEX IF NOT EXISTS notes_folder_id_idx ON public.notes (folder_id);
CREATE INDEX IF NOT EXISTS notes_updated_at_idx ON public.notes (updated_at DESC);
CREATE INDEX IF NOT EXISTS note_folders_user_id_idx ON public.note_folders (user_id);

ALTER TABLE public.note_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "note_folders_select_own" ON public.note_folders;
CREATE POLICY "note_folders_select_own" ON public.note_folders FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "note_folders_insert_own" ON public.note_folders;
CREATE POLICY "note_folders_insert_own" ON public.note_folders FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "note_folders_update_own" ON public.note_folders;
CREATE POLICY "note_folders_update_own" ON public.note_folders FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "note_folders_delete_own" ON public.note_folders;
CREATE POLICY "note_folders_delete_own" ON public.note_folders FOR DELETE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "notes_select_own" ON public.notes;
CREATE POLICY "notes_select_own" ON public.notes FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "notes_insert_own" ON public.notes;
CREATE POLICY "notes_insert_own" ON public.notes FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "notes_update_own" ON public.notes;
CREATE POLICY "notes_update_own" ON public.notes FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "notes_delete_own" ON public.notes;
CREATE POLICY "notes_delete_own" ON public.notes FOR DELETE USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.set_notes_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS notes_updated_at ON public.notes;
CREATE TRIGGER notes_updated_at
  BEFORE UPDATE ON public.notes
  FOR EACH ROW
  EXECUTE FUNCTION public.set_notes_updated_at();
