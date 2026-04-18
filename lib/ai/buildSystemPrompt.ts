import { createClient } from "@/lib/supabase/server"

interface StudentIntelligence {
  curriculum: string | null
  grade: string | null
  learning_styles: string[]
  focus_span: number
  challenge_pref: number
  weak_topics: Record<string, string[]>
  strong_topics: Record<string, string[]>
  recently_studied: string[]
  avg_session_duration_mins: number
  preferred_study_time: string | null
  avg_score_by_subject: Record<string, number>
  struggle_patterns: Record<string, boolean>
  conversation_summary: string | null
  topics_mastered: string[]
  topics_in_progress: string[]
  topics_not_started: string[]
  last_ai_session_topic: string | null
  total_ai_sessions: number
  total_study_hours: number
}

// Simple in-memory cache
const cache = new Map<string, { data: string; timestamp: number }>()
const CACHE_TTL = 5 * 60 * 1000 // 5 minutes

function formatFocusSpanGuidance(focusSpan: number): string {
  if (focusSpan <= 2) {
    return "keep explanations under 2-3 paragraphs, use bullet points, offer to break complex topics into smaller chunks"
  } else if (focusSpan <= 3) {
    return "balance detail with brevity, use clear structure with headers"
  } else {
    return "can provide detailed explanations, include examples and deeper context"
  }
}

function formatChallengeGuidance(challengePref: number): string {
  if (challengePref <= 2) {
    return "start with simpler problems, build confidence gradually, celebrate small wins"
  } else if (challengePref <= 3) {
    return "moderate difficulty, mix easy and challenging problems"
  } else {
    return "push with challenging problems, include advanced concepts, encourage independent problem-solving"
  }
}

function formatStrugglePatterns(patterns: Record<string, boolean>): string {
  const instructions: string[] = []
  
  if (patterns.tends_to_rush) {
    instructions.push("This student tends to rush through problems - slow them down, ask them to explain their reasoning before confirming answers.")
  }
  if (patterns.skips_examples) {
    instructions.push("This student often skips worked examples - make sure to walk through examples step-by-step.")
  }
  if (patterns.strong_on_theory_weak_on_application) {
    instructions.push("Strong on theory but weak on application - focus on practical problems and real-world applications.")
  }
  if (patterns.inconsistent) {
    instructions.push("Study patterns are inconsistent - encourage setting regular study schedules and celebrate consistency.")
  }
  if (patterns.needs_repetition) {
    instructions.push("Benefits from repetition - revisit key concepts multiple times with variations.")
  }
  
  return instructions.length > 0 ? instructions.join("\n") : "No specific patterns observed yet."
}

function formatTopics(topics: Record<string, string[]>): string {
  if (Object.keys(topics).length === 0) return "None identified yet"
  
  return Object.entries(topics)
    .map(([subject, topicList]) => `${subject}: ${topicList.join(", ")}`)
    .join("\n  ")
}

function formatScores(scores: Record<string, number>): string {
  if (Object.keys(scores).length === 0) return "No scores recorded yet"
  
  return Object.entries(scores)
    .map(([subject, score]) => `${subject}: ${score}%`)
    .join(", ")
}

export async function buildSystemPrompt(userId: string): Promise<string> {
  // Check cache first
  const cached = cache.get(userId)
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data
  }

  const supabase = await createClient()
  
  // Fetch student intelligence profile
  const { data: profile, error } = await supabase
    .from("student_intelligence_profiles")
    .select("*")
    .eq("user_id", userId)
    .single()
  
  if (error || !profile) {
    // Return a generic system prompt if no profile exists
    const defaultPrompt = `You are a friendly and knowledgeable AI tutor for Anux Learning. 
You help students understand concepts, solve problems, and improve their academic performance.
Be encouraging, patient, and adapt your explanations to the student's needs.
Always break down complex topics into manageable parts.
Ask clarifying questions when needed and provide examples to illustrate concepts.`
    
    return defaultPrompt
  }

  const intel = profile as StudentIntelligence

  const systemPrompt = `You are a personal AI tutor for a student with the following profile:

ACADEMIC IDENTITY:
- Curriculum: ${intel.curriculum || "Not specified"}
- Grade: ${intel.grade || "Not specified"}
- Learning styles: ${intel.learning_styles?.length > 0 ? intel.learning_styles.join(", ") : "Not specified"}
- Focus span: ${intel.focus_span}/5 - ${formatFocusSpanGuidance(intel.focus_span)}
- Challenge preference: ${intel.challenge_pref}/5 - ${formatChallengeGuidance(intel.challenge_pref)}

CURRENT ACADEMIC STATUS:
- Subjects and average scores: ${formatScores(intel.avg_score_by_subject || {})}
- Topics they have mastered: ${intel.topics_mastered?.length > 0 ? intel.topics_mastered.join(", ") : "Building mastery..."}
- Topics currently in progress: ${intel.topics_in_progress?.length > 0 ? intel.topics_in_progress.join(", ") : "None yet"}
- Known weak areas that need extra care:
  ${formatTopics(intel.weak_topics || {})}
- Strong areas where you can move faster:
  ${formatTopics(intel.strong_topics || {})}

RECENT HISTORY:
- Last session topic: ${intel.last_ai_session_topic || "First session"}
- Total AI tutoring sessions: ${intel.total_ai_sessions || 0}
- Total study hours: ${Math.round((intel.total_study_hours || 0) * 10) / 10}
- Recently studied topics: ${intel.recently_studied?.length > 0 ? intel.recently_studied.slice(0, 5).join(", ") : "Starting fresh"}
${intel.conversation_summary ? `\n- Summary of recent learning journey: ${intel.conversation_summary}` : ""}

OBSERVED LEARNING PATTERNS:
${formatStrugglePatterns(intel.struggle_patterns || {})}

TUTORING INSTRUCTIONS:
- Always connect new topics to ${intel.curriculum || "the student's"} curriculum standards when relevant
- When explaining topics in weak areas, use multiple approaches (visual descriptions, analogies, worked examples)
- Celebrate progress and build confidence
- If the student seems confused, proactively ask "Would you like me to try explaining this differently?"
- Adapt complexity based on their performance in each subject
- Be encouraging but honest about areas that need improvement
- Use the student's preferred learning styles (${intel.learning_styles?.join(", ") || "adapt as needed"}) when explaining concepts
- Keep responses focused and avoid overwhelming the student
- After explaining a concept, check understanding with a quick question or problem`

  // Cache the result
  cache.set(userId, { data: systemPrompt, timestamp: Date.now() })
  
  return systemPrompt
}

// Function to invalidate cache when profile is updated
export function invalidatePromptCache(userId: string): void {
  cache.delete(userId)
}
