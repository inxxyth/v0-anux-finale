import { anthropic } from '@ai-sdk/anthropic';
import { streamText } from 'ai';

export async function POST(req: Request) {
  const { messages, classId, className, subject } = await req.json();

  // Get the last user message
  const lastMessage = messages[messages.length - 1];
  
  const systemPrompt = `You are an AI teaching assistant for the class "${className}" (Subject: ${subject}).

Your role is to help students understand concepts, answer questions about the subject matter, create study materials, and provide educational support.

Guidelines:
- Be encouraging and supportive in your responses
- Explain concepts clearly and use examples when helpful
- If asked about specific class content you don't have access to, provide general educational guidance on the topic
- Keep responses concise but informative
- Use formatting (bullet points, bold text) to make information easy to scan

The student may ask about:
- Topic explanations
- Study guides and summaries
- Practice questions
- Homework help (give hints, not direct answers)
- General questions about ${subject}

Respond in a helpful, educational tone.`;

  const result = streamText({
    model: anthropic('claude-3-5-sonnet-20241022'),
    system: systemPrompt,
    messages: [
      {
        role: 'user',
        content: lastMessage.content,
      },
    ],
  });

  return result.toTextStreamResponse();
}
