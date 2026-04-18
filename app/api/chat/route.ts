import { convertToModelMessages, streamText, type UIMessage } from "ai"
import { anthropic } from "@ai-sdk/anthropic"
import { createClient } from "@/lib/supabase/server"
import { buildTutorSystemPrompt } from "@/lib/ai/build-tutor-system-prompt"
import { getStudentIntelligenceProfile } from "@/lib/student-intelligence"
import { formatSyllabusMatchesForPrompt, searchSyllabusChunksForUser } from "@/lib/syllabus/search"

export const maxDuration = 60

const modelId = process.env.ANTHROPIC_MODEL_ID ?? "claude-sonnet-4-20250514"

function lastUserMessageText(messages: UIMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i]
    if (m.role !== "user") continue
    const text = m.parts
      .filter((p): p is { type: "text"; text: string } => p.type === "text")
      .map((p) => p.text)
      .join("")
    const t = text.trim()
    if (t) return t
  }
  return ""
}

export async function POST(req: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return new Response("Unauthorized", { status: 401 })
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return new Response("Missing ANTHROPIC_API_KEY", { status: 500 })
  }

  const body = (await req.json()) as { messages: UIMessage[] }
  const { messages } = body

  if (!messages?.length) {
    return new Response("messages required", { status: 400 })
  }

  const profile = await getStudentIntelligenceProfile(supabase, user.id)
  const lastUser = lastUserMessageText(messages)
  const querySeed = lastUser || profile?.current_context?.trim() || "syllabus overview"

  const chunks = await searchSyllabusChunksForUser(supabase, user.id, querySeed, 8)
  const syllabusBlock = formatSyllabusMatchesForPrompt(chunks)
  const system = buildTutorSystemPrompt(profile, syllabusBlock)

  const result = streamText({
    model: anthropic(modelId),
    system,
    messages: await convertToModelMessages(messages),
  })

  return result.toUIMessageStreamResponse()
}
