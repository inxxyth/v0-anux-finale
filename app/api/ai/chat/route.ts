import { streamText, convertToModelMessages, UIMessage, consumeStream } from "ai"
import { createClient } from "@/lib/supabase/server"
import { buildSystemPrompt } from "@/lib/ai/buildSystemPrompt"
import { updateIntelligenceAfterSession } from "@/lib/ai/updateIntelligence"

export const maxDuration = 60

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return new Response("Unauthorized", { status: 401 })
    }

    const { 
      messages, 
      conversationId,
      subject,
      topic 
    }: { 
      messages: UIMessage[]
      conversationId?: string
      subject?: string
      topic?: string
    } = await req.json()

    // Build personalized system prompt
    const systemPrompt = await buildSystemPrompt(user.id)

    // Stream the response
    const result = streamText({
      model: "openai/gpt-4o-mini",
      system: systemPrompt,
      messages: await convertToModelMessages(messages),
      abortSignal: req.signal,
    })

    return result.toUIMessageStreamResponse({
      originalMessages: messages,
      onFinish: async ({ messages: allMessages, isAborted }) => {
        if (isAborted) return
        
        try {
          // Save conversation to database
          let convId = conversationId
          
          if (!convId) {
            // Create new conversation
            const { data: newConv } = await supabase
              .from("ai_conversations")
              .insert({
                user_id: user.id,
                subject,
                topic,
                title: topic || subject || "AI Tutoring Session",
              })
              .select("id")
              .single()
            
            convId = newConv?.id
          }

          if (convId) {
            // Save the last user message and assistant response
            const lastUserMsg = allMessages.filter(m => m.role === "user").pop()
            const lastAssistantMsg = allMessages.filter(m => m.role === "assistant").pop()
            
            const messagesToInsert = []
            
            if (lastUserMsg) {
              const userContent = lastUserMsg.parts
                ?.filter((p): p is { type: "text"; text: string } => p.type === "text")
                .map(p => p.text)
                .join("") || ""
              
              messagesToInsert.push({
                conversation_id: convId,
                user_id: user.id,
                role: "user",
                content: userContent,
              })
            }
            
            if (lastAssistantMsg) {
              const assistantContent = lastAssistantMsg.parts
                ?.filter((p): p is { type: "text"; text: string } => p.type === "text")
                .map(p => p.text)
                .join("") || ""
              
              messagesToInsert.push({
                conversation_id: convId,
                user_id: user.id,
                role: "assistant",
                content: assistantContent,
              })
            }
            
            if (messagesToInsert.length > 0) {
              await supabase.from("ai_messages").insert(messagesToInsert)
            }
            
            // Update conversation timestamp
            await supabase
              .from("ai_conversations")
              .update({ updated_at: new Date().toISOString() })
              .eq("id", convId)
          }

          // Update intelligence profile
          const conversationHistory = allMessages.map(m => ({
            role: m.role as "user" | "assistant",
            content: m.parts
              ?.filter((p): p is { type: "text"; text: string } => p.type === "text")
              .map(p => p.text)
              .join("") || "",
          }))
          
          await updateIntelligenceAfterSession(
            user.id,
            conversationHistory,
            topic,
            subject
          )
        } catch (err) {
          console.error("[v0] Error saving conversation:", err)
        }
      },
      consumeSseStream: consumeStream,
    })
  } catch (error) {
    console.error("[v0] AI chat error:", error)
    return new Response("Internal Server Error", { status: 500 })
  }
}
