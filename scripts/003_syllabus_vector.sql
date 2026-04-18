-- Syllabus chunks for pgvector + tutor RAG
-- Requires: create extension if not exists vector;

CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS public.syllabus_chunks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  source_title TEXT,
  content TEXT NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  embedding vector(1536),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS syllabus_chunks_user_id_idx ON public.syllabus_chunks (user_id);

-- HNSW works well on Supabase for cosine similarity
CREATE INDEX IF NOT EXISTS syllabus_chunks_embedding_idx ON public.syllabus_chunks
  USING hnsw (embedding vector_cosine_ops);

ALTER TABLE public.syllabus_chunks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "syllabus_chunks_select_own" ON public.syllabus_chunks;
CREATE POLICY "syllabus_chunks_select_own" ON public.syllabus_chunks FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "syllabus_chunks_insert_own" ON public.syllabus_chunks;
CREATE POLICY "syllabus_chunks_insert_own" ON public.syllabus_chunks FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "syllabus_chunks_update_own" ON public.syllabus_chunks;
CREATE POLICY "syllabus_chunks_update_own" ON public.syllabus_chunks FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "syllabus_chunks_delete_own" ON public.syllabus_chunks;
CREATE POLICY "syllabus_chunks_delete_own" ON public.syllabus_chunks FOR DELETE USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.match_syllabus_chunks (
  query_embedding vector(1536),
  match_count INT DEFAULT 8,
  filter_user_id UUID DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  content TEXT,
  source_title TEXT,
  similarity FLOAT
)
LANGUAGE SQL
STABLE
AS $$
  SELECT
    s.id,
    s.content,
    s.source_title,
    1 - (s.embedding <=> query_embedding) AS similarity
  FROM public.syllabus_chunks s
  WHERE s.embedding IS NOT NULL
    AND (filter_user_id IS NULL OR s.user_id = filter_user_id)
  ORDER BY s.embedding <=> query_embedding
  LIMIT match_count;
$$;

GRANT EXECUTE ON FUNCTION public.match_syllabus_chunks (vector, INT, UUID) TO authenticated;
