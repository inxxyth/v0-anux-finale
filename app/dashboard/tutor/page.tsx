import { redirect } from "next/navigation"

import { TutorChatWorkspace, type TutorKnowledgePreview } from "@/components/dashboard/tutor-chat"
import { createClient } from "@/lib/supabase/server"
import { getStudentIntelligenceProfile } from "@/lib/student-intelligence"
import { searchSyllabusChunksForUser } from "@/lib/syllabus/search"
import { materialTypography } from "@/lib/material-design"

function toPreview(matches: Awaited<ReturnType<typeof searchSyllabusChunksForUser>>): TutorKnowledgePreview {
  return matches.map((m) => ({
    title: m.source_title?.trim() || "Syllabus excerpt",
    snippet: m.content.length > 180 ? `${m.content.slice(0, 180)}…` : m.content,
  }))
}

export default async function TutorPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const profile = await getStudentIntelligenceProfile(supabase, user.id)
  const seed = profile?.current_context?.trim() || "syllabus overview"
  const initialMatches = await searchSyllabusChunksForUser(supabase, user.id, seed, 4)
  const knowledgePreview = toPreview(initialMatches)

  return (
    <div className="space-y-4">
      <div>
        <h1 className={materialTypography.headlineLarge}>Intelligence Tutor</h1>
        <p className={materialTypography.bodyMedium + " text-muted-foreground"}>
          Your profile and live syllabus retrieval shape every system prompt.
        </p>
      </div>
      <TutorChatWorkspace profile={profile} knowledgePreview={knowledgePreview} />
    </div>
  )
}
