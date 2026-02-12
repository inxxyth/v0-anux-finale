import { createClient } from "@/lib/supabase/server"
import { BookOpen, Brain, Calendar, FileText, Clock, Flame, Star, Sparkles } from "lucide-react"
import Link from "next/link"
import { calculateLevel, xpProgress } from "@/lib/gamification"

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const [profileResult, classesResult, tasksResult, notesResult, statsResult] = await Promise.all([
    user ? supabase.from("profiles").select("*").eq("id", user.id).maybeSingle() : null,
    user ? supabase.from("classes").select("id").eq("user_id", user.id) : null,
    user ? supabase.from("tasks").select("id, status").eq("user_id", user.id) : null,
    user ? supabase.from("notes").select("id").eq("user_id", user.id) : null,
    user ? supabase.from("user_stats").select("*").eq("user_id", user.id).maybeSingle() : null,
  ])

  const profile = profileResult?.data
  const classCount = classesResult?.data?.length || 0
  const taskCount = tasksResult?.data?.length || 0
  const completedTasks = tasksResult?.data?.filter((t) => t.status === "completed").length || 0
  const noteCount = notesResult?.data?.length || 0
  const userStats = statsResult?.data

  const displayName = profile?.full_name || user?.email?.split("@")[0] || "there"
  const level = userStats ? calculateLevel(userStats.total_xp || 0) : 1
  const progress = userStats ? xpProgress(userStats.total_xp || 0) : { current: 0, needed: 100, percentage: 0 }

  const quickActions = [
    { href: "/dashboard/classes", label: "Classes", icon: BookOpen, color: "bg-primary" },
    { href: "/dashboard/ai-tutor", label: "AI Tutor", icon: Brain, color: "bg-accent" },
    { href: "/dashboard/quizzes", label: "Quizzes", icon: Sparkles, color: "bg-purple-500" },
    { href: "/dashboard/planner", label: "Planner", icon: Calendar, color: "bg-green-500" },
    { href: "/dashboard/notes", label: "Notes", icon: FileText, color: "bg-pink-500" },
  ]

  const stats = [
    { label: "Classes", value: classCount.toString(), icon: BookOpen },
    { label: "Tasks", value: `${completedTasks}/${taskCount}`, icon: Clock },
    { label: "Notes", value: noteCount.toString(), icon: FileText },
    { label: "Streak", value: `${userStats?.current_streak || 0}`, icon: Flame },
  ]

  return (
    <div className="space-y-6">
      {/* Welcome + Level */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="border-4 border-foreground bg-background p-6 shadow-[6px_6px_0px_0px_#0a0a0a]">
          <h2 className="text-2xl font-black md:text-3xl">Welcome back, {displayName}!</h2>
          <p className="mt-1 text-muted-foreground">
            {profile?.subscription_status === "active"
              ? `You're on the ${profile.subscription_plan} plan. Keep learning!`
              : "Start your learning journey today."}
          </p>
        </div>
        <div className="border-4 border-foreground bg-background p-6 shadow-[6px_6px_0px_0px_#0a0a0a]">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center border-4 border-foreground bg-primary shadow-[4px_4px_0px_0px_#0a0a0a]">
              <span className="text-2xl font-black text-white">{level}</span>
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h3 className="font-bold">Level {level}</h3>
                <span className="flex items-center gap-1 text-sm font-bold text-primary">
                  <Star className="h-4 w-4" /> {userStats?.total_xp || 0} XP
                </span>
              </div>
              <div className="mt-2 h-3 border-4 border-foreground bg-secondary">
                <div className="h-full bg-primary transition-all" style={{ width: `${progress.percentage}%` }} />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {progress.current} / {progress.needed} XP to next level
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="border-4 border-foreground bg-background p-4 shadow-[4px_4px_0px_0px_#0a0a0a]"
          >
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

      {/* Quick Actions */}
      <div>
        <h3 className="mb-4 text-xl font-bold">Quick Actions</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {quickActions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="group relative flex flex-col items-center gap-3 border-4 border-foreground bg-background p-6 shadow-[6px_6px_0px_0px_#0a0a0a] transition-all hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[3px_3px_0px_0px_#0a0a0a]"
            >
              <div
                className={`flex h-14 w-14 items-center justify-center border-4 border-foreground ${action.color} shadow-[4px_4px_0px_0px_#0a0a0a]`}
              >
                <action.icon className="h-7 w-7 text-white" />
              </div>
              <span className="font-bold">{action.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Getting Started */}
      <div className="border-4 border-foreground bg-background p-6 shadow-[6px_6px_0px_0px_#0a0a0a]">
        <h3 className="mb-4 text-xl font-bold">Getting Started</h3>
        <div className="space-y-3">
          {[
            { done: classCount > 0, text: "Create your first class to organize your learning" },
            { done: taskCount > 0, text: "Add tasks to your study planner" },
            { done: noteCount > 0, text: "Take notes to remember key concepts" },
          ].map((step, i) => (
            <div key={i} className="flex items-center gap-3 border-4 border-foreground p-3">
              <div
                className={`flex h-8 w-8 items-center justify-center border-2 border-foreground ${step.done ? "bg-green-500" : "bg-secondary"} text-sm font-bold ${step.done ? "text-white" : ""}`}
              >
                {step.done ? "✓" : i + 1}
              </div>
              <span>{step.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
