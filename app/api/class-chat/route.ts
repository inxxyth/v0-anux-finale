import { generateText } from "ai"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const { message, classId, materials } = await request.json()

    const materialContext = materials
      .map(
        (m: { title: string; content: string; type: string }) =>
          `[${m.type.toUpperCase()}] ${m.title}:\n${m.content || "No content available"}`,
      )
      .join("\n\n---\n\n")

    const systemPrompt = `You are an AI teaching assistant for this class. You have access ONLY to the following class materials:

${materialContext || "No materials have been uploaded yet."}

Your role:
- Answer questions based ONLY on the class materials provided above
- Help explain concepts from the materials
- If asked about something not in the materials, politely say you can only help with topics covered in the class materials
- Be encouraging and supportive
- Use clear, simple language appropriate for students
- If the materials are empty, let the student know no materials have been uploaded yet`

    const { text } = await generateText({
      model: "openai/gpt-4o-mini",
      system: systemPrompt,
      prompt: message,
    })

    return NextResponse.json({ response: text })
  } catch (error) {
    console.error("Class chat error:", error)
    return NextResponse.json({
      response:
        "I'm having trouble connecting right now. This could be a temporary issue. Please try again in a moment, or check with your instructor if the problem persists.",
    })
  }
}
