"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Brain, Send, Trash2, Sparkles, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

type Message = {
  id: string
  role: "user" | "assistant"
  content: string
  created_at: string
}

export default function AITutorPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(true)
  const [isDemoMode, setIsDemoMode] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetchMessages()
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const fetchMessages = async () => {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      setIsFetching(false)
      return
    }

    const { data } = await supabase
      .from("chat_messages")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true })
      .limit(50)

    setMessages(data || [])
    setIsFetching(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage = input.trim()
    setInput("")
    setIsLoading(true)

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const tempUserMsg: Message = {
      id: `temp-${Date.now()}`,
      role: "user",
      content: userMessage,
      created_at: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, tempUserMsg])

    // Save user message to DB
    const { data: savedUserMsg } = await supabase
      .from("chat_messages")
      .insert({ user_id: user.id, role: "user", content: userMessage })
      .select()
      .single()

    if (savedUserMsg) {
      setMessages((prev) => prev.map((m) => (m.id === tempUserMsg.id ? savedUserMsg : m)))
    }

    try {
      const response = await fetch("/api/ai-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage }),
      })

      const data = await response.json()

      if (data.isDemo) {
        setIsDemoMode(true)
      }

      if (data.reply) {
        const { data: savedAssistantMsg } = await supabase
          .from("chat_messages")
          .insert({ user_id: user.id, role: "assistant", content: data.reply })
          .select()
          .single()

        if (savedAssistantMsg) {
          setMessages((prev) => [...prev, savedAssistantMsg])
        }
      }
    } catch (error) {
      console.error("AI Error:", error)
      const errorMsg: Message = {
        id: `error-${Date.now()}`,
        role: "assistant",
        content:
          "I'm having trouble connecting right now. Please try again in a moment, or explore other features of Anux Learning!",
        created_at: new Date().toISOString(),
      }
      setMessages((prev) => [...prev, errorMsg])
    }

    setIsLoading(false)
  }

  const clearHistory = async () => {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return
    await supabase.from("chat_messages").delete().eq("user_id", user.id)
    setMessages([])
    setIsDemoMode(false)
  }

  if (isFetching) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin border-4 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-black">AI Tutor</h2>
          <p className="text-muted-foreground">Your personal AI-powered learning assistant</p>
        </div>
        {messages.length > 0 && (
          <Button
            variant="outline"
            onClick={clearHistory}
            className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all bg-transparent"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Clear History
          </Button>
        )}
      </div>

      {isDemoMode && (
        <div className="mb-4 flex items-center gap-2 border-4 border-yellow-500 bg-yellow-50 p-3">
          <AlertCircle className="h-5 w-5 text-yellow-600" />
          <p className="text-sm font-medium text-yellow-800">
            Demo Mode: AI service is being configured. Showing sample responses.
          </p>
        </div>
      )}

      <div className="flex-1 border-4 border-foreground bg-background shadow-[6px_6px_0px_0px_#0a0a0a] overflow-hidden flex flex-col">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="relative mb-4">
                <div className="flex h-24 w-24 items-center justify-center border-4 border-foreground bg-primary shadow-[4px_4px_0px_0px_#0a0a0a]">
                  <Brain className="h-12 w-12 text-white" />
                </div>
                <div className="absolute -right-2 -top-2 border-4 border-foreground bg-accent px-2 py-1 shadow-[2px_2px_0px_0px_#0a0a0a]">
                  <Sparkles className="h-4 w-4 text-white" />
                </div>
              </div>
              <h3 className="text-xl font-bold mb-2">Hello! I'm your AI Tutor</h3>
              <p className="text-muted-foreground max-w-md">
                Ask me anything about your studies. I can help explain concepts, answer questions, and guide your
                learning.
              </p>
              <div className="mt-6 grid gap-2 sm:grid-cols-2">
                {[
                  "Explain quantum physics simply",
                  "Help me understand calculus",
                  "What are the causes of WW2?",
                  "Tips for better studying",
                ].map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => setInput(prompt)}
                    className="text-left px-4 py-2 border-4 border-foreground bg-secondary hover:bg-secondary/80 font-medium text-sm transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[80%] p-4 border-4 border-foreground ${msg.role === "user" ? "bg-primary text-white" : "bg-secondary"} shadow-[4px_4px_0px_0px_#0a0a0a]`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))
          )}
          {isLoading && (
            <div className="flex justify-start">
              <div className="max-w-[80%] p-4 border-4 border-foreground bg-secondary shadow-[4px_4px_0px_0px_#0a0a0a]">
                <div className="flex gap-1">
                  <div className="h-2 w-2 bg-foreground rounded-full animate-bounce" />
                  <div className="h-2 w-2 bg-foreground rounded-full animate-bounce [animation-delay:0.1s]" />
                  <div className="h-2 w-2 bg-foreground rounded-full animate-bounce [animation-delay:0.2s]" />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSubmit} className="p-4 border-t-4 border-foreground bg-secondary">
          <div className="flex gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask your AI tutor anything..."
              className="flex-1 min-h-[60px] max-h-[120px] border-4 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a] resize-none"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  handleSubmit(e)
                }
              }}
            />
            <Button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="h-auto border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
            >
              <Send className="h-5 w-5" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
