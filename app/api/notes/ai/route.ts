import { generateText } from "ai"
import { anthropic } from "@ai-sdk/anthropic"
import { createClient } from "@/lib/supabase/server"
import { z } from "zod"

export const maxDuration = 60

const modelId = process.env.ANTHROPIC_MODEL_ID ?? "claude-sonnet-4-20250514"

const bodySchema = z.object({
  action: z.enum([
    "explain",
    "simplify",
    "elaborate",
    "quiz",
    "summarize",
    "flashcards",
    "gaps",
    "connect_class",
    "create",
    "chat",
    "expand",
    "improve",
  ]),
  selection: z.string().optional(),
  noteContent: z.string().optional(),
  noteTitle: z.string().optional(),
})

export async function POST(req: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 })
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: "Missing ANTHROPIC_API_KEY" }, { status: 500 })
  }

  const json = await req.json()
  const parsed = bodySchema.safeParse(json)
  if (!parsed.success) {
    return Response.json({ error: "Invalid body" }, { status: 400 })
  }

  const { action, selection, noteContent, noteTitle } = parsed.data
  const plain = (selection || "").trim() || stripHtml(noteContent || "")
  const ctx = noteTitle ? `Note title: ${noteTitle}\n\n` : ""

  let prompt = ""
  switch (action) {
    case "explain":
      prompt = `${ctx}Explain the following excerpt clearly for a student. Use short paragraphs.\n\n"""${plain}"""`
      break
    case "simplify":
      prompt = `${ctx}Rewrite the following in simpler language. Keep meaning; shorter sentences.\n\n"""${plain}"""`
      break
    case "elaborate":
      prompt = `${ctx}Elaborate on the following: add detail, one example, and a quick check-for-understanding question.\n\n"""${plain}"""`
      break
    case "quiz":
      prompt = `${ctx}Create exactly 3 short-answer quiz questions based only on:\n\n"""${plain}"""\n\nRespond as JSON array of 3 strings (the questions only), no markdown.`
      break
    case "summarize":
      prompt = `${ctx}Summarize the following notes as a tight bullet list (max 8 bullets). Plain text bullets starting with "-".\n\n"""${stripHtml(noteContent || "")}"""`
      break
    case "flashcards":
      prompt = `${ctx}From the following notes, create 5–8 flashcards. Respond as JSON array only: [{"front":"...","back":"..."}]\n\n"""${stripHtml(noteContent || "")}"""`
      break
    case "gaps":
      prompt = `${ctx}Identify possible gaps or missing topics a student might need, given these notes. Bullet list, max 6 items, constructive tone.\n\n"""${stripHtml(noteContent || "")}"""`
      break
    case "connect_class":
      prompt = `${ctx}Suggest how this note could connect to a typical class unit and one assignment idea. Short sections: "Class link" and "Assignment idea".\n\n"""${stripHtml(noteContent || "")}"""`
      break
    case "create":
      prompt = `Create a well-structured note about: "${selection}". Use HTML formatting with <h2> for section headings, <p> for paragraphs, <ul><li> for bullet points. Include an introduction, 2-3 key sections with details, and a brief conclusion. Make it educational and engaging.`
      break
    case "chat":
      prompt = `You are a helpful AI assistant helping with a note titled "${noteTitle}". The note content is:\n\n"""${stripHtml(noteContent || "")}"""\n\nUser question: "${selection}". Provide a helpful, concise answer. If relevant to the note content, reference it.`
      break
    case "expand":
      prompt = `${ctx}Expand the following note with more detail, examples, and explanations. Keep the existing content and add to it. Use HTML formatting with <h2> for new sections, <p> for paragraphs, <ul><li> for bullet points.\n\n"""${stripHtml(noteContent || "")}"""`
      break
    case "improve":
      prompt = `${ctx}Improve the following note by enhancing clarity, adding missing context, fixing any issues, and making it more engaging and educational. Use HTML formatting with <h2> for sections, <p> for paragraphs, <ul><li> for bullet points.\n\n"""${stripHtml(noteContent || "")}"""`
      break
  }

  const { text } = await generateText({
    model: anthropic(modelId),
    prompt,
  })

  return Response.json({ text: text.trim() })
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
}
