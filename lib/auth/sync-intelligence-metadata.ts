import type { SupabaseClient } from "@supabase/supabase-js"

import { getStudentIntelligenceProfile } from "@/lib/student-intelligence"

/**
 * Mirrors `student_intelligence_profiles` into JWT `user.user_metadata.anux_intelligence`
 * so client code can read a snapshot of the Brain without an extra round-trip.
 */
export async function syncIntelligenceProfileToUserMetadata(supabase: SupabaseClient): Promise<{
  ok: boolean
  error?: string
}> {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: "Not authenticated" }

  const profile = await getStudentIntelligenceProfile(supabase, user.id)
  const anux_intelligence = {
    current_context: profile?.current_context ?? null,
    learning_style: profile?.learning_style ?? null,
    mastery_percent: profile?.mastery_percent ?? null,
    updated_at: profile?.updated_at ?? null,
  }

  const { error } = await supabase.auth.updateUser({
    data: { anux_intelligence },
  })

  if (error) return { ok: false, error: error.message }
  return { ok: true }
}
