"use client"

import { useState, useRef, useEffect } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { 
  Brain, 
  Send, 
  ChevronRight, 
  ChevronDown, 
  Trash2, 
  Sparkles,
  BookOpen,
  Target,
  TrendingUp,
  AlertCircle,
  RefreshCw,
  User
} from "lucide-react"
import { Button } from "@/components/ui/button"
import useSWR, { mutate } from "swr"
import Link from "next/link"

interface IntelligenceProfile {
  curriculum: string | null
  grade: string | null
  learning_styles: string[]
  weak_topics: Record<string, string[]>
  strong_topics: Record<string, string[]>
  recently_studied: string[]
  total_ai_sessions: number
  topics_mastered: string[]
  topics_in_progress: string[]
  avg_score_by_subject: Record<string, number>
  struggle_patterns: Record<string, boolean>
}

const fetcher = (url: string) => fetch(url).then(res => res.json())

function IntelligenceWidget() {
  const [isExpanded, setIsExpanded] = useState(true)
  const [isResetting, setIsResetting] = useState(false)
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  
  const { data: intelligence, error, isLoading } = useSWR<IntelligenceProfile>(
    "/api/ai/intelligence",
    fetcher,
    { refreshInterval: 30000 }
  )

  const handleReset = async () => {
    setIsResetting(true)
    try {
      await fetch("/api/ai/intelligence", { method: "DELETE" })
      mutate("/api/ai/intelligence")
      setShowResetConfirm(false)
    } catch (err) {
      console.error("Failed to reset:", err)
    } finally {
      setIsResetting(false)
    }
  }

  const weakTopicsCount = intelligence?.weak_topics 
    ? Object.values(intelligence.weak_topics).flat().length 
    : 0
  const strongTopicsCount = intelligence?.strong_topics
    ? Object.values(intelligence.strong_topics).flat().length
    : 0
  const totalTopics = weakTopicsCount + strongTopicsCount + (intelligence?.topics_in_progress?.length || 0)

  // Get pattern observation
  const getPatternObservation = () => {
    const patterns = intelligence?.struggle_patterns || {}
    if (patterns.tends_to_rush) return "Your AI noticed you might benefit from slowing down on problems"
    if (patterns.needs_repetition) return "Your AI noticed you learn better with repeated practice"
    if (patterns.strong_on_theory_weak_on_application) return "Your AI noticed you&apos;re great at theory but could use more practice problems"
    return null
  }

  const patternObservation = getPatternObservation()

  return (
    <div className="border-4 border-foreground bg-background shadow-[4px_4px_0px_0px_#0a0a0a]">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex w-full items-center justify-between p-4 font-bold hover:bg-secondary/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-primary" />
          <span>What your AI knows about you</span>
        </div>
        {isExpanded ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
      </button>
      
      {isExpanded && (
        <div className="border-t-4 border-foreground p-4 space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : error ? (
            <p className="text-sm text-muted-foreground">Failed to load profile</p>
          ) : (
            <>
              {/* Stats */}
              <div className="flex items-center gap-2 text-sm">
                <BookOpen className="h-4 w-4 text-muted-foreground" />
                <span>Currently tracking: <strong>{totalTopics} topics</strong></span>
              </div>

              {/* Weak Areas */}
              {weakTopicsCount > 0 && (
                <div>
                  <div className="flex items-center gap-2 text-sm mb-2">
                    <AlertCircle className="h-4 w-4 text-red-500" />
                    <span className="font-medium">Needs work:</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(intelligence?.weak_topics || {}).flatMap(([subject, topics]) =>
                      topics.slice(0, 3).map((topic) => (
                        <span
                          key={`${subject}-${topic}`}
                          className="px-2 py-1 text-xs border-2 border-red-500 bg-red-50 text-red-700 font-medium"
                        >
                          {topic}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Strong Areas */}
              {strongTopicsCount > 0 && (
                <div>
                  <div className="flex items-center gap-2 text-sm mb-2">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    <span className="font-medium">Strong areas:</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(intelligence?.strong_topics || {}).flatMap(([subject, topics]) =>
                      topics.slice(0, 3).map((topic) => (
                        <span
                          key={`${subject}-${topic}`}
                          className="px-2 py-1 text-xs border-2 border-green-500 bg-green-50 text-green-700 font-medium"
                        >
                          {topic}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Pattern Observation */}
              {patternObservation && (
                <div className="p-3 bg-blue-50 border-2 border-blue-200 text-sm">
                  <div className="flex items-start gap-2">
                    <Sparkles className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                    <span className="text-blue-700">{patternObservation}</span>
                  </div>
                </div>
              )}

              {/* Session Count */}
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Target className="h-4 w-4" />
                <span>Your AI has known you for <strong>{intelligence?.total_ai_sessions || 0}</strong> sessions</span>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-2 pt-2 border-t border-border">
                <Link href="/dashboard/settings">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start border-2 border-foreground shadow-[2px_2px_0px_0px_#0a0a0a] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#0a0a0a] transition-all"
                    size="sm"
                  >
                    <User className="h-4 w-4 mr-2" />
                    View full learning profile
                  </Button>
                </Link>
                
                {showResetConfirm ? (
                  <div className="p-3 border-2 border-red-500 bg-red-50">
                    <p className="text-sm text-red-700 mb-2">
                      This will erase all AI memories. Are you sure?
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={handleReset}
                        disabled={isResetting}
                        className="flex-1"
                      >
                        {isResetting ? "Resetting..." : "Yes, reset"}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowResetConfirm(false)}
                        className="flex-1 border-2"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowResetConfirm(true)}
                    className="w-full justify-start border-2 border-foreground text-red-600 hover:bg-red-50 shadow-[2px_2px_0px_0px_#0a0a0a] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#0a0a0a] transition-all"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Reset AI memory
                  </Button>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default function AITutorPage() {
  const [input, setInput] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const { messages, sendMessage, status, setMessages } = useChat({
    transport: new DefaultChatTransport({ api: "/api/ai/chat" }),
  })

  const isLoading = status === "streaming" || status === "submitted"

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return
    sendMessage({ text: input })
    setInput("")
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const handleClearChat = () => {
    setMessages([])
  }

  return (
    <div className="flex gap-6 h-[calc(100vh-140px)]">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col border-4 border-foreground bg-background shadow-[6px_6px_0px_0px_#0a0a0a]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b-4 border-foreground">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center border-4 border-foreground bg-primary shadow-[2px_2px_0px_0px_#0a0a0a]">
              <Brain className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-black">AI Tutor</h2>
              <p className="text-xs text-muted-foreground">Your personal learning assistant</p>
            </div>
          </div>
          {messages.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearChat}
              className="border-2 border-foreground shadow-[2px_2px_0px_0px_#0a0a0a] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#0a0a0a] transition-all"
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Clear
            </Button>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="flex h-16 w-16 items-center justify-center border-4 border-foreground bg-primary shadow-[4px_4px_0px_0px_#0a0a0a] mb-4">
                <Sparkles className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-black mb-2">Ready to help you learn!</h3>
              <p className="text-muted-foreground max-w-md mb-6">
                Ask me anything about your subjects. I&apos;ll adapt my explanations to your learning style and help you master any topic.
              </p>
              <div className="grid grid-cols-2 gap-3 max-w-md">
                {[
                  "Explain quadratic equations",
                  "Help me with essay writing",
                  "What is photosynthesis?",
                  "Practice algebra problems",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => {
                      setInput(suggestion)
                      inputRef.current?.focus()
                    }}
                    className="p-3 text-sm text-left border-2 border-foreground bg-secondary hover:bg-secondary/80 shadow-[2px_2px_0px_0px_#0a0a0a] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#0a0a0a] transition-all"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] p-4 border-4 border-foreground shadow-[3px_3px_0px_0px_#0a0a0a] ${
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    {message.role === "user" ? (
                      <User className="h-4 w-4" />
                    ) : (
                      <Brain className="h-4 w-4" />
                    )}
                    <span className="text-xs font-bold uppercase">
                      {message.role === "user" ? "You" : "AI Tutor"}
                    </span>
                  </div>
                  <div className="text-sm whitespace-pre-wrap">
                    {message.parts.map((part, index) => {
                      if (part.type === "text") {
                        return <span key={index}>{part.text}</span>
                      }
                      return null
                    })}
                  </div>
                </div>
              </div>
            ))
          )}
          {isLoading && (
            <div className="flex justify-start">
              <div className="max-w-[80%] p-4 border-4 border-foreground bg-secondary shadow-[3px_3px_0px_0px_#0a0a0a]">
                <div className="flex items-center gap-2">
                  <Brain className="h-4 w-4 animate-pulse" />
                  <span className="text-xs font-bold uppercase">AI Tutor</span>
                </div>
                <div className="flex gap-1 mt-2">
                  <span className="w-2 h-2 bg-foreground rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 bg-foreground rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 bg-foreground rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} className="p-4 border-t-4 border-foreground">
          <div className="flex gap-3">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything..."
              rows={1}
              className="flex-1 resize-none p-3 border-4 border-foreground bg-background shadow-[3px_3px_0px_0px_#0a0a0a] focus:outline-none focus:ring-0 font-medium placeholder:text-muted-foreground"
              disabled={isLoading}
            />
            <Button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="border-4 border-foreground bg-primary text-primary-foreground shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all disabled:opacity-50 px-6"
            >
              <Send className="h-5 w-5" />
            </Button>
          </div>
        </form>
      </div>

      {/* Right Sidebar - Intelligence Widget */}
      <div className="w-80 flex-shrink-0 hidden lg:block">
        <IntelligenceWidget />
      </div>
    </div>
  )
}
