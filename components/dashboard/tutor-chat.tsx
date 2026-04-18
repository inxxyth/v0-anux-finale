"use client"

import { useChat } from "@ai-sdk/react"
import type { UIMessage } from "ai"
import { Brain, SendHorizontal } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import remarkMath from "remark-math"
import rehypeKatex from "rehype-katex"
import "katex/dist/katex.min.css"

import type { StudentIntelligenceProfile } from "@/lib/student-intelligence"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

const neoCard = "border-[3px] border-foreground bg-background shadow-[6px_6px_0px_0px_#000000]"
const neoInset = "border-2 border-foreground bg-secondary/40"
const neoBtn =
  "border-[3px] border-foreground font-bold shadow-[4px_4px_0px_0px_#000000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000000] transition-all"

export type TutorKnowledgePreview = { title: string; snippet: string }[]

const QUICK_ACTIONS = [
  { label: "Simplify this", prompt: "Simplify the last explanation you gave. Use shorter sentences and one concrete analogy." },
  { label: "Practice problem", prompt: "Give me a practice problem at my level, then show the solution only after I attempt it." },
  { label: "Summarize syllabus", prompt: "Summarize the key ideas from my current context as a tight syllabus-style outline with checkboxes." },
] as const

function messageText(m: UIMessage): string {
  return m.parts
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join("")
}

function MarkdownBody({ text, className }: { text: string; className?: string }) {
  return (
    <div
      className={cn(
        "max-w-none text-sm leading-relaxed [&_blockquote]:border-l-4 [&_blockquote]:border-foreground [&_blockquote]:pl-3 [&_code]:rounded-none [&_code]:border [&_code]:border-foreground [&_code]:bg-muted/80 [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.9em] [&_h1]:mb-2 [&_h1]:text-base [&_h1]:font-black [&_h2]:mb-2 [&_h2]:text-sm [&_h2]:font-black [&_h3]:mb-1 [&_h3]:text-sm [&_h3]:font-bold [&_li]:my-0.5 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-3 [&_pre]:border-2 [&_pre]:border-foreground [&_pre]:bg-secondary [&_pre]:p-3 [&_pre]:font-mono [&_pre]:text-[0.85em] [&_pre]:shadow-[3px_3px_0_0_#000000] [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-foreground [&_td]:p-2 [&_th]:border [&_th]:border-foreground [&_th]:p-2 [&_th]:font-black [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5",
        className,
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
        {text}
      </ReactMarkdown>
    </div>
  )
}

function IntelligenceWidget({
  profile,
  knowledgePreview,
}: {
  profile: StudentIntelligenceProfile | null
  knowledgePreview: TutorKnowledgePreview
}) {
  const style = profile?.learning_style?.trim() || "Not set — complete your Intelligence profile"
  const mastery =
    profile?.mastery_percent != null && !Number.isNaN(profile.mastery_percent)
      ? `${Math.round(profile.mastery_percent)}%`
      : "—"

  return (
    <aside className={cn("sticky top-4 z-10 flex w-full flex-col gap-3 p-4 lg:max-w-sm", neoCard)}>
      <div className="flex items-center gap-2 border-b-2 border-foreground pb-2">
        <div className="flex h-10 w-10 items-center justify-center border-2 border-foreground bg-primary shadow-[3px_3px_0_0_#000000]">
          <Brain className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-xs font-black uppercase tracking-wide">Intelligence Brain</p>
          <p className="text-[10px] font-bold text-muted-foreground">Syllabus-aware tutor</p>
        </div>
      </div>

      <div className={cn("space-y-2 p-2", neoInset)}>
        <p className="text-[10px] font-black uppercase text-muted-foreground">Knowledge source</p>
        <p className="text-[11px] font-medium leading-snug text-muted-foreground">
          Top excerpts from your syllabus index (vector search). Updates each message you send.
        </p>
        {knowledgePreview.length === 0 ? (
          <p className="text-sm font-bold leading-snug">— No chunks retrieved yet. Ingest syllabus text into `syllabus_chunks` or ask a question.</p>
        ) : (
          <ul className="space-y-2">
            {knowledgePreview.map((k, idx) => (
              <li key={`${k.title}-${idx}`} className="border-l-4 border-primary pl-2">
                <p className="text-xs font-black uppercase">{k.title}</p>
                <p className="text-xs font-medium leading-snug text-muted-foreground">{k.snippet}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className={cn("space-y-1 p-2", neoInset)}>
        <p className="text-[10px] font-black uppercase text-muted-foreground">Learning style</p>
        <p className="text-sm font-black leading-snug">{style}</p>
        <p className="text-[11px] font-bold text-muted-foreground">Mastery estimate: {mastery}</p>
      </div>
    </aside>
  )
}

export function TutorChatWorkspace({
  profile,
  knowledgePreview,
}: {
  profile: StudentIntelligenceProfile | null
  knowledgePreview: TutorKnowledgePreview
}) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [input, setInput] = useState("")

  const { messages, sendMessage, status, stop, error } = useChat()

  const busy = status === "streaming" || status === "submitted"

  const scrollToBottom = useCallback(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, busy, scrollToBottom])

  const onQuickAction = (prompt: string) => {
    void sendMessage({ text: prompt })
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const t = input.trim()
    if (!t || busy) return
    setInput("")
    await sendMessage({ text: t })
  }

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
      <div className="lg:order-1 lg:w-full lg:max-w-sm">
        <IntelligenceWidget profile={profile} knowledgePreview={knowledgePreview} />
      </div>

      <div className="lg:order-2 lg:min-w-0 lg:flex-1">
        <div className={cn("flex min-h-[70vh] flex-col", neoCard)}>
          <div className="border-b-[3px] border-foreground px-4 py-3">
            <h2 className="text-xl font-black">AI Tutor</h2>
            <p className="text-xs font-medium text-muted-foreground">Streaming tutor · Neobrutalist ANUX</p>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4" style={{ maxHeight: "min(70vh, 720px)" }}>
            {messages.length === 0 && (
              <div className={cn("border-2 border-dashed border-foreground/40 p-4 text-center text-sm font-medium text-muted-foreground")}>
                Ask anything about your syllabus. Quick actions below seed the conversation.
              </div>
            )}
            {messages.map((m) => {
              const text = messageText(m)
              if (!text && m.role === "assistant") return null
              const isUser = m.role === "user"
              return (
                <div
                  key={m.id}
                  className={cn(
                    "max-w-[95%] border-[3px] border-foreground p-3 shadow-[4px_4px_0px_0px_#000000]",
                    isUser ? "ml-auto bg-primary text-primary-foreground" : "mr-auto bg-secondary",
                  )}
                >
                  {isUser ? (
                    <p className="whitespace-pre-wrap text-sm font-semibold">{text}</p>
                  ) : (
                    <MarkdownBody text={text} className="[&_a]:text-primary [&_a]:underline" />
                  )}
                </div>
              )
            })}
            {busy && (
              <div className="mr-auto border-[3px] border-foreground bg-secondary px-3 py-2 text-sm font-bold shadow-[4px_4px_0px_0px_#000000]">
                Thinking…
              </div>
            )}
          </div>

          {error && (
            <div className="border-t-2 border-destructive bg-destructive/10 px-4 py-2 text-sm font-bold text-destructive">
              {error.message}
            </div>
          )}

          <div className="border-t-[3px] border-foreground p-3">
            <div className="mb-2 flex flex-wrap gap-2">
              {QUICK_ACTIONS.map((a) => (
                <Button
                  key={a.label}
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={busy}
                  className={cn(neoBtn, "h-8 rounded-none text-xs")}
                  onClick={() => onQuickAction(a.prompt)}
                >
                  {a.label}
                </Button>
              ))}
            </div>
            <form onSubmit={onSubmit} className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="flex-1 space-y-1">
                <Label htmlFor="tutor-input" className="text-xs font-black uppercase">
                  Message
                </Label>
                <Input
                  id="tutor-input"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="What are you stuck on?"
                  disabled={busy}
                  className={cn("rounded-none border-[3px] border-foreground font-medium shadow-[3px_3px_0_0_#000000]")}
                />
              </div>
              <div className="flex gap-2">
                {busy && (
                  <Button type="button" variant="outline" className={cn(neoBtn, "rounded-none")} onClick={() => stop()}>
                    Stop
                  </Button>
                )}
                <Button type="submit" disabled={busy || !input.trim()} className={cn(neoBtn, "rounded-none bg-primary text-primary-foreground")}>
                  <SendHorizontal className="mr-2 h-4 w-4" />
                  Send
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
