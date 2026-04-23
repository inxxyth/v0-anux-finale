-- AI Chat History Table for real AI conversation logs
-- This replaces hardcoded AI chat metrics with actual conversation data

CREATE TABLE IF NOT EXISTS public.ai_chat_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    session_id UUID NOT NULL DEFAULT gen_random_uuid(),
    message_type TEXT NOT NULL CHECK (message_type IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    topic_category TEXT,
    tokens_used INTEGER DEFAULT 0,
    model_used TEXT DEFAULT 'gpt-3.5-turbo',
    response_time_ms INTEGER,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    feedback TEXT,
    is_bookmarked BOOLEAN DEFAULT FALSE,
    related_class_id BIGINT REFERENCES public.classes(id) ON DELETE SET NULL,
    related_subject TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.ai_chat_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own chat history"
    ON public.ai_chat_history FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own chat messages"
    ON public.ai_chat_history FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own chat messages"
    ON public.ai_chat_history FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own chat messages"
    ON public.ai_chat_history FOR DELETE
    USING (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_ai_chat_history_user_id ON public.ai_chat_history(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_chat_history_session_id ON public.ai_chat_history(session_id);
CREATE INDEX IF NOT EXISTS idx_ai_chat_history_created_at ON public.ai_chat_history(created_at);
CREATE INDEX IF NOT EXISTS idx_ai_chat_history_topic_category ON public.ai_chat_history(topic_category);
CREATE INDEX IF NOT EXISTS idx_ai_chat_history_related_class_id ON public.ai_chat_history(related_class_id);

-- Function to get chat statistics for a user
CREATE OR REPLACE FUNCTION public.get_user_chat_stats(p_user_id UUID)
RETURNS TABLE (
    total_conversations BIGINT,
    total_messages BIGINT,
    avg_session_length NUMERIC,
    most_discussed_topics TEXT[],
    total_tokens_used BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(DISTINCT session_id) as total_conversations,
        COUNT(*) as total_messages,
        AVG(session_length) as avg_session_length,
        mode() WITHIN GROUP (ORDER BY topic_category) as most_discussed_topics,
        SUM(tokens_used) as total_tokens_used
    FROM (
        SELECT 
            session_id,
            topic_category,
            tokens_used,
            COUNT(*) as session_length
        FROM public.ai_chat_history
        WHERE user_id = p_user_id
        GROUP BY session_id, topic_category, tokens_used
    ) session_stats;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
