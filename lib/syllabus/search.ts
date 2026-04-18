import { embed } from "ai"
import { openai } from "@ai-sdk/openai"
import type { SupabaseClient } from "@supabase/supabase-js"

export type SyllabusChunkMatch = {
  id: string
  content: string
  source_title: string | null
  similarity: number | null
}

const MATCH_RPC = process.env.SYLLABUS_MATCH_RPC ?? "match_syllabus_chunks"

function sanitizeIlike(q: string): string {
  return q.replace(/%/g, "").slice(0, 120)
}

/**
 * Retrieves the most relevant syllabus excerpts for a natural-language query.
 * Uses OpenAI embeddings + `match_syllabus_chunks` when `OPENAI_API_KEY` is set;
 * otherwise falls back to a simple `ilike` search on `syllabus_chunks.content`.
 */
export async function searchSyllabusChunksForUser(
  supabase: SupabaseClient,
  userId: string,
  query: string,
  matchCount = 6,
): Promise<SyllabusChunkMatch[]> {
  const q = query.trim()
  if (!q) return []

  if (process.env.OPENAI_API_KEY) {
    try {
      const { embedding } = await embed({
        model: openai.embedding("text-embedding-3-small"),
        value: q,
      })

      const { data, error } = await supabase.rpc(MATCH_RPC, {
        query_embedding: embedding,
        match_count: matchCount,
        filter_user_id: userId,
      })

      if (!error && Array.isArray(data)) {
        return data.map((row: Record<string, unknown>) => ({
          id: String(row.id ?? ""),
          content: String(row.content ?? ""),
          source_title: (row.source_title as string) ?? null,
          similarity: typeof row.similarity === "number" ? row.similarity : null,
        }))
      }
      if (error) {
        console.warn("[syllabus] RPC match failed:", error.message)
      }
    } catch (e) {
      console.warn("[syllabus] embedding search failed:", e)
    }
  }

  const safe = sanitizeIlike(q)
  if (!safe) return []

  const { data: fallback, error: fbError } = await supabase
    .from("syllabus_chunks")
    .select("id, content, source_title")
    .eq("user_id", userId)
    .ilike("content", `%${safe}%`)
    .limit(matchCount)

  if (fbError) {
    console.warn("[syllabus] text fallback failed:", fbError.message)
    return []
  }

  return (
    fallback?.map((row) => ({
      id: String(row.id),
      content: String(row.content ?? ""),
      source_title: row.source_title ?? null,
      similarity: null,
    })) ?? []
  )
}

export function formatSyllabusMatchesForPrompt(matches: SyllabusChunkMatch[]): string {
  if (!matches.length) {
    return "No syllabus excerpts were retrieved. Answer from general principles and ask the student to upload or link syllabus content if needed."
  }
  return matches
    .map((m, i) => {
      const title = m.source_title?.trim() || "Syllabus excerpt"
      return `### Excerpt ${i + 1}: ${title}\n${m.content.trim()}`
    })
    .join("\n\n")
}
