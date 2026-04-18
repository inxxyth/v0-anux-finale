import type { SupabaseClient } from "@supabase/supabase-js"

/**
 * Columns expected on `student_intelligence_profiles`:
 * user_id, current_context, learning_style, mastery_percent (0–100), optional updated_at
 */
export type StudentIntelligenceProfile = {
  user_id: string
  current_context: string | null
  learning_style: string | null
  mastery_percent: number | null
  updated_at?: string | null
}

export async function getStudentIntelligenceProfile(
  supabase: SupabaseClient,
  userId: string,
): Promise<StudentIntelligenceProfile | null> {
  const { data, error } = await supabase
    .from("student_intelligence_profiles")
    .select("user_id, current_context, learning_style, mastery_percent, updated_at")
    .eq("user_id", userId)
    .maybeSingle()

  if (error) {
    console.error("[student_intelligence_profiles]", error.message)
    return null
  }

  return data as StudentIntelligenceProfile | null
}
