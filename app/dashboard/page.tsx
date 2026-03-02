"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { BookOpen, Brain, Calendar, FileText, Clock, Layers, Sparkles } from "lucide-react"
import Link from "next/link"

export default function DashboardPage() {
  const [displayName, setDisplayName] = useState("there")
  const [plan, setPlan] = useState<string | null>(null)
  const [counts, setCounts] = useState({ classes: 0, tasks: 0, completedTasks: 0, notes: 0 })
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle()
        setDisplayName(profile?.full_name || user.email?.split("@")[0] || "there")
        setPlan(profile?.subscription_status === "active" ? profile.subscription_plan : null)

        // Fetch counts in parallel, handle missing tables gracefully
        const results = await Promise.allSettled([
          supabase.from("classes").select("id", { count: "exact", head: true }).eq("user_id", user.id),
          supabase.from("tasks").select("id, status").eq("user_id", user.id),
          supabase.from("notes").select("id", { count: "exact", head: true }).eq("user_id", user.id),
        ])

        const classCount = results[0].status === "fulfilled" ? (results[0].value.count ?? 0) : 0
        const taskData = results[0].status === "fulfilled" && results[1].status === "fulfilled" ? (results[1].value.data || []) : []
        const noteCount = results[2].status === "fulfilled" ? (results[2].value.count ?? 0) : 0

        setCounts({
          classes: classCount,
          tasks: taskData.length,
          completedTasks: taskData.filter((t: { status: string }) => t.status === "completed").length,
          notes: noteCount,
        })
      } catch (e) {
        console.error("Dashboard load error:", e)
      } finally {
        setLoaded(true)
      }
    }
    load()
  }, [])

  const quickActions = [
    { href: "/dashboard/classes", label: "Classes", icon: BookOpen, color: "bg-primary" },
    { href: "/dashboard/ai-tutor", label: "AI Tutor", icon: Brain, color: "bg-[#FF6B6B]" },
    { href: "/dashboard/flashcards", label: "Flashcards", icon: Layers, color: "bg-purple-500" },
    { href: "/dashboard/planner", label: "Planner", icon: Calendar, color: "bg-green-500" },
    { href: "/dashboard/notes", label: "Notes", icon: FileText, color: "bg-pink-500" },
    { href: "/dashboard/quizzes", label: "Quizzes", icon: Sparkles, color: "bg-amber-500" },
  ]

  const stats = [
    { label: "Classes", value: counts.classes.toString(), icon: BookOpen },
    { label: "Tasks", value: `${counts.completedTasks}/${counts.tasks}`, icon: Clock },
    { label: "Notes", value: counts.notes.toString(), icon: FileText },
    { label: "Flashcards", value: "--", icon: Layers },
  ]

  if (!loaded) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin border-4 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="border-4 border-foreground bg-background p-6 shadow-[6px_6px_0px_0px_#0a0a0a]">
        <h2 className="text-2xl font-black md:text-3xl text-balance">Welcome back, {displayName}!</h2>
        <p className="mt-1 text-muted-foreground">
          {plan ? `You're on the ${plan} plan. Keep learning!` : "Start your learning journey today."}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="border-4 border-foreground bg-background p-4 shadow-[4px_4px_0px_0px_#0a0a0a]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="text-3xl font-black">{stat.value}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center border-4 border-foreground bg-secondary">
                <stat.icon className="h-6 w-6" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div>
        <h3 className="mb-4 text-xl font-bold">Quick Actions</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {quickActions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="group flex flex-col items-center gap-3 border-4 border-foreground bg-background p-6 shadow-[6px_6px_0px_0px_#0a0a0a] transition-all hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[3px_3px_0px_0px_#0a0a0a]"
            >
              <div className={`flex h-14 w-14 items-center justify-center border-4 border-foreground ${action.color} shadow-[4px_4px_0px_0px_#0a0a0a]`}>
                <action.icon className="h-7 w-7 text-white" />
              </div>
              <span className="font-bold">{action.label}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="border-4 border-foreground bg-background p-6 shadow-[6px_6px_0px_0px_#0a0a0a]">
        <h3 className="mb-4 text-xl font-bold">Getting Started</h3>
        <div className="space-y-3">
          {[
            { done: counts.classes > 0, text: "Create your first class to organize your learning", href: "/dashboard/classes" },
            { done: counts.tasks > 0, text: "Add tasks to your study planner", href: "/dashboard/planner" },
            { done: counts.notes > 0, text: "Take notes to remember key concepts", href: "/dashboard/notes" },
          ].map((step, i) => (
            <Link key={i} href={step.href} className="flex items-center gap-3 border-4 border-foreground p-3 hover:bg-secondary transition-colors">
              <div className={`flex h-8 w-8 items-center justify-center border-2 border-foreground ${step.done ? "bg-green-500 text-white" : "bg-secondary"} text-sm font-bold`}>
                {step.done ? "\u2713" : i + 1}
              </div>
              <span className="font-medium">{step.text}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
