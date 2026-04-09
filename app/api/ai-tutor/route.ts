import { generateText } from "ai"

const DEMO_RESPONSES: Record<string, string> = {
  default: `I'm Anux AI Tutor! While the AI service is being set up, here's what I can help you with:

**Study Tips:**
- Break study sessions into 25-minute focused blocks (Pomodoro Technique)
- Review notes within 24 hours to improve retention
- Practice active recall instead of passive reading
- Teach concepts to others to solidify understanding

**How to Use Anux:**
- Create classes to organize your subjects
- Use the Study Planner to track assignments
- Take notes for each class
- Try the Quiz Generator to test yourself

Feel free to explore the platform while the AI features are being configured!`,

  quantum: `**Quantum Physics Simplified:**

Imagine you have a coin spinning in the air. While spinning, it's neither heads nor tails - it's both at the same time! This is similar to "superposition" in quantum physics.

**Key Concepts:**
1. **Superposition**: Particles exist in multiple states simultaneously until measured
2. **Wave-Particle Duality**: Light and matter behave as both waves and particles
3. **Quantum Entanglement**: Two particles become connected, affecting each other instantly regardless of distance

**Real-world Applications:**
- Quantum computers
- MRI machines
- Laser technology
- Semiconductors in your phone

This is a simplified overview - the actual math involves complex wave functions and probability!`,

  calculus: `**Understanding Calculus:**

Calculus is the mathematics of change and motion. Think of it as the math that describes how things grow, shrink, or move.

**Two Main Branches:**

1. **Differential Calculus (Derivatives)**
   - Measures rate of change
   - Example: How fast is a car accelerating at any moment?
   - Formula: f'(x) = lim(h→0) [f(x+h) - f(x)] / h

2. **Integral Calculus (Integrals)**
   - Measures accumulation/area
   - Example: Total distance traveled given varying speed
   - Think of it as "adding up infinite tiny pieces"

**Key Tips:**
- Master algebra first
- Practice, practice, practice
- Visualize with graphs
- Understand the "why" not just the "how"`,

  study: `**Evidence-Based Study Tips:**

1. **Spaced Repetition**
   - Review material at increasing intervals
   - Day 1 → Day 3 → Day 7 → Day 14
   - Better than cramming!

2. **Active Recall**
   - Test yourself instead of re-reading
   - Use flashcards or practice problems
   - Close your notes and try to remember

3. **Pomodoro Technique**
   - 25 minutes focused study
   - 5 minute break
   - After 4 rounds, take a longer break

4. **Teach Others**
   - Explaining concepts reveals gaps in understanding
   - "If you can't explain it simply, you don't understand it well enough"

5. **Sleep & Exercise**
   - Memory consolidation happens during sleep
   - Exercise improves cognitive function

Use Anux's Study Planner to schedule these techniques!`,
}

function getDemoResponse(message: string): string {
  const lowerMessage = message.toLowerCase()
  if (lowerMessage.includes("quantum")) return DEMO_RESPONSES.quantum
  if (lowerMessage.includes("calculus") || lowerMessage.includes("derivative") || lowerMessage.includes("integral"))
    return DEMO_RESPONSES.calculus
  if (lowerMessage.includes("study") || lowerMessage.includes("tip") || lowerMessage.includes("learn"))
    return DEMO_RESPONSES.study
  return DEMO_RESPONSES.default
}

export async function POST(request: Request) {
  try {
    const { message } = await request.json()

    if (!message) {
      return Response.json({ error: "Message is required" }, { status: 400 })
    }

    try {
      const { text } = await generateText({
        model: "openai/gpt-4o-mini",
        system: `You are Anux AI Tutor, a friendly and knowledgeable educational assistant. 
Your role is to help students learn and understand concepts across all subjects.
- Explain concepts clearly and simply
- Use examples and analogies when helpful
- Encourage curiosity and deeper learning
- Be patient and supportive
- Format responses with markdown for readability
- Use bullet points and headers when appropriate
- If you don't know something, say so honestly
- Keep responses concise but thorough`,
        prompt: message,
      })

      return Response.json({ reply: text })
    } catch (aiError) {
      console.error("AI Error (using demo mode):", aiError)
      const demoReply = getDemoResponse(message)
      return Response.json({
        reply: demoReply,
        isDemo: true,
      })
    }
  } catch (error) {
    console.error("AI Tutor Error:", error)
    return Response.json({
      reply: getDemoResponse(""),
      isDemo: true,
    })
  }
}
