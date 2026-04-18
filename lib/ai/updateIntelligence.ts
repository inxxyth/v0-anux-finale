import { createClient } from "@/lib/supabase/server"
import { invalidatePromptCache } from "./buildSystemPrompt"

interface ConversationMessage {
  role: "user" | "assistant"
  content: string
}

/**
 * Updates the student intelligence profile after an AI tutoring session
 * Called after each assistant response
 */
export async function updateIntelligenceAfterSession(
  userId: string,
  messages: ConversationMessage[],
  topic?: string,
  subject?: string
): Promise<void> {
  const supabase = await createClient()
  
  // Get current profile
  const { data: profile } = await supabase
    .from("student_intelligence_profiles")
    .select("*")
    .eq("user_id", userId)
    .single()
  
  if (!profile) return

  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
    total_ai_sessions: (profile.total_ai_sessions || 0) + 1,
  }

  // Update last session topic if provided
  if (topic) {
    updates.last_ai_session_topic = topic
    
    // Update recently studied (keep last 10)
    const recentlyStudied = profile.recently_studied || []
    if (!recentlyStudied.includes(topic)) {
      updates.recently_studied = [topic, ...recentlyStudied].slice(0, 10)
    }
    
    // Add to topics in progress if not already mastered
    const topicsInProgress = profile.topics_in_progress || []
    const topicsMastered = profile.topics_mastered || []
    if (!topicsMastered.includes(topic) && !topicsInProgress.includes(topic)) {
      updates.topics_in_progress = [...topicsInProgress, topic].slice(0, 20)
    }
  }

  // Detect struggle patterns from conversation
  const userMessages = messages
    .filter(m => m.role === "user")
    .map(m => m.content.toLowerCase())
  
  const strugglePatterns = { ...(profile.struggle_patterns || {}) }
  
  // Check for repeated questions (asking same thing multiple times)
  const questionCounts = new Map<string, number>()
  userMessages.forEach(msg => {
    // Simple similarity check - look for repeated question starters
    const words = msg.split(" ").slice(0, 5).join(" ")
    questionCounts.set(words, (questionCounts.get(words) || 0) + 1)
  })
  
  const hasRepeatedQuestions = Array.from(questionCounts.values()).some(count => count >= 2)
  if (hasRepeatedQuestions && topic && subject) {
    // Student asked same question multiple times - might be a weak topic
    const weakTopics = { ...(profile.weak_topics || {}) }
    if (!weakTopics[subject]) weakTopics[subject] = []
    if (!weakTopics[subject].includes(topic)) {
      weakTopics[subject] = [...weakTopics[subject], topic].slice(0, 10)
      updates.weak_topics = weakTopics
    }
    strugglePatterns.needs_repetition = true
  }
  
  // Check for understanding signals
  const understandingPhrases = ["i understand", "i get it", "makes sense", "got it", "oh i see", "that's clear"]
  const hasUnderstanding = userMessages.some(msg => 
    understandingPhrases.some(phrase => msg.includes(phrase))
  )
  
  if (hasUnderstanding && topic && subject) {
    // Move topic to strong if they express understanding
    const strongTopics = { ...(profile.strong_topics || {}) }
    if (!strongTopics[subject]) strongTopics[subject] = []
    if (!strongTopics[subject].includes(topic)) {
      strongTopics[subject] = [...strongTopics[subject], topic].slice(0, 10)
      updates.strong_topics = strongTopics
    }
    
    // Move from in progress to mastered
    const topicsMastered = profile.topics_mastered || []
    const topicsInProgress = profile.topics_in_progress || []
    if (!topicsMastered.includes(topic)) {
      updates.topics_mastered = [...topicsMastered, topic].slice(0, 50)
      updates.topics_in_progress = topicsInProgress.filter(t => t !== topic)
    }
  }
  
  updates.struggle_patterns = strugglePatterns

  // Update the profile
  await supabase
    .from("student_intelligence_profiles")
    .update(updates)
    .eq("user_id", userId)
  
  // Invalidate cache
  invalidatePromptCache(userId)
}

/**
 * Updates intelligence after a quiz/assignment submission
 */
export async function updateIntelligenceAfterSubmission(
  userId: string,
  subject: string,
  topic: string,
  score: number,
  totalPossible: number
): Promise<void> {
  const supabase = await createClient()
  
  const { data: profile } = await supabase
    .from("student_intelligence_profiles")
    .select("*")
    .eq("user_id", userId)
    .single()
  
  if (!profile) return

  const percentage = Math.round((score / totalPossible) * 100)
  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  }

  // Update average score by subject
  const avgScores = { ...(profile.avg_score_by_subject || {}) }
  if (avgScores[subject]) {
    // Running average
    avgScores[subject] = Math.round((avgScores[subject] + percentage) / 2)
  } else {
    avgScores[subject] = percentage
  }
  updates.avg_score_by_subject = avgScores

  // Update weak/strong topics based on score
  if (percentage < 60) {
    // Add to weak topics
    const weakTopics = { ...(profile.weak_topics || {}) }
    if (!weakTopics[subject]) weakTopics[subject] = []
    if (!weakTopics[subject].includes(topic)) {
      weakTopics[subject] = [...weakTopics[subject], topic].slice(0, 10)
    }
    updates.weak_topics = weakTopics
    
    // Remove from strong topics if present
    const strongTopics = { ...(profile.strong_topics || {}) }
    if (strongTopics[subject]) {
      strongTopics[subject] = strongTopics[subject].filter((t: string) => t !== topic)
      updates.strong_topics = strongTopics
    }
  } else if (percentage > 85) {
    // Add to strong topics
    const strongTopics = { ...(profile.strong_topics || {}) }
    if (!strongTopics[subject]) strongTopics[subject] = []
    if (!strongTopics[subject].includes(topic)) {
      strongTopics[subject] = [...strongTopics[subject], topic].slice(0, 10)
    }
    updates.strong_topics = strongTopics
    
    // Move to mastered
    const topicsMastered = profile.topics_mastered || []
    if (!topicsMastered.includes(topic)) {
      updates.topics_mastered = [...topicsMastered, topic].slice(0, 50)
    }
    
    // Remove from weak topics if present
    const weakTopics = { ...(profile.weak_topics || {}) }
    if (weakTopics[subject]) {
      weakTopics[subject] = weakTopics[subject].filter((t: string) => t !== topic)
      updates.weak_topics = weakTopics
    }
  }

  await supabase
    .from("student_intelligence_profiles")
    .update(updates)
    .eq("user_id", userId)
  
  invalidatePromptCache(userId)
}

/**
 * Updates study session duration
 */
export async function updateStudySession(
  userId: string,
  durationMins: number,
  subject?: string,
  topic?: string
): Promise<void> {
  const supabase = await createClient()
  
  // Record the study session
  await supabase.from("study_sessions").insert({
    user_id: userId,
    duration_mins: durationMins,
    subject,
    topic,
    ended_at: new Date().toISOString(),
  })
  
  // Update profile stats
  const { data: profile } = await supabase
    .from("student_intelligence_profiles")
    .select("avg_session_duration_mins, total_study_hours")
    .eq("user_id", userId)
    .single()
  
  if (!profile) return

  const currentAvg = profile.avg_session_duration_mins || 0
  const newAvg = currentAvg ? Math.round((currentAvg + durationMins) / 2) : durationMins
  const totalHours = (profile.total_study_hours || 0) + (durationMins / 60)

  await supabase
    .from("student_intelligence_profiles")
    .update({
      avg_session_duration_mins: newAvg,
      total_study_hours: totalHours,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
  
  invalidatePromptCache(userId)
}

/**
 * Resets the AI's memory for a user
 */
export async function resetIntelligence(userId: string): Promise<void> {
  const supabase = await createClient()
  
  await supabase
    .from("student_intelligence_profiles")
    .update({
      weak_topics: {},
      strong_topics: {},
      recently_studied: [],
      avg_session_duration_mins: 0,
      preferred_study_time: null,
      avg_score_by_subject: {},
      struggle_patterns: {},
      conversation_summary: null,
      topics_mastered: [],
      topics_in_progress: [],
      topics_not_started: [],
      last_ai_session_topic: null,
      total_ai_sessions: 0,
      total_study_hours: 0,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
  
  // Delete conversation history
  await supabase
    .from("ai_conversations")
    .delete()
    .eq("user_id", userId)
  
  invalidatePromptCache(userId)
}
