import { createClient } from "@/lib/supabase/server"
import {
  BookOpen,
  Brain,
  Calendar,
  FileText,
  CheckCircle2,
  ArrowRight,
  Lightbulb,
  Flame,
  Plus,
} from "lucide-react"
import Link from "next/link"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user?.id ?? "")
    .single()

  const { data: classes } = await supabase
    .from("user_classes")
    .select("*")
    .eq("user_id", user?.id ?? "")

  const { data: tasks } = await supabase
    .from("tasks")
    .select("*")
    .eq("user_id", user?.id ?? "")

  const { count: conversations } = await supabase
    .from("conversations")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user?.id ?? "")

  // Fetch today's scheduled sessions
  const today = new Date().toISOString().split("T")[0]
  const { data: scheduledSessions } = await supabase
    .from("scheduled_sessions")
    .select("*")
    .eq("user_id", user?.id ?? "")
    .eq("date", today)
    .order("start_time", { ascending: true })

  const displayName = profile?.full_name?.split(" ")[0] || "Learner"
  const curriculum = profile?.curriculum || "CBSE"
  const grade = profile?.grade || "Grade 10"
  const streak = profile?.streak || 12

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return { text: "Good morning", emoji: "🌅" }
    if (hour < 18) return { text: "Good afternoon", emoji: "☀️" }
    return { text: "Good evening", emoji: "🌙" }
  }

  const greeting = getGreeting()
  const classesCount = classes?.length || 0
  const tasksCount = tasks?.length || 0
  const conversationsCount = conversations || 0
  const upcomingTasks = tasks?.slice(0, 3) || []
  const recentClasses = classes?.slice(0, 3) || []

  // Use real data if available, fallback to mock data
  const todaySchedule = scheduledSessions?.map((session) => ({
    time: session.start_time || "TBD",
    subject: session.subject || "Session",
    duration: session.duration || "1h",
  })) || [
      { time: "9:00 AM", subject: "Mathematics", duration: "1h" },
      { time: "11:00 AM", subject: "Physics", duration: "1.5h" },
    ]

  const weeklyProgress = [
    { day: "Mon", hours: 2 },
    { day: "Tue", hours: 3 },
    { day: "Wed", hours: 2.5 },
    { day: "Thu", hours: 4 },
    { day: "Fri", hours: 3.5 },
    { day: "Sat", hours: 2 },
    { day: "Sun", hours: 1.5 },
  ]
  const currentWeeklyHours = weeklyProgress.reduce((sum, day) => sum + day.hours, 0)
  const weeklyGoal = 15

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* GREETING & PROFILE */}
        <div className="border-4 border-foreground bg-background shadow-[6px_6px_0px_0px_rgba(10,10,10,0.2)] p-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-4xl font-black">
                {greeting.emoji} {greeting.text}, <span className="text-[#2563eb]">{displayName}</span>!
              </h1>
              <div className="flex items-center gap-2 mt-3">
                <span className="px-3 py-1 border-2 border-foreground bg-blue-100 text-sm font-bold">
                  {curriculum} • {grade}
                </span>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center justify-end gap-1">
                <Flame className="h-6 w-6 text-orange-500" />
                <span className="text-2xl font-black">{streak}</span>
              </div>
              <p className="text-xs font-bold text-muted-foreground mt-1">day streak</p>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <span className="px-3 py-1 border-2 border-foreground bg-background text-xs font-bold">Visual Learner</span>
            <span className="px-3 py-1 border-2 border-foreground bg-background text-xs font-bold">Problem Solver</span>
          </div>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="border-4 border-foreground bg-background shadow-[4px_4px_0px_0px_rgba(10,10,10,0.2)] p-4">
            <p className="text-sm font-bold text-muted-foreground mb-2">Classes Enrolled</p>
            <div className="flex justify-between items-end">
              <p className="text-3xl font-black">{classesCount}</p>
              <Link
                href="/dashboard/classes"
                className="px-2 py-1 border-2 border-foreground bg-[#2563eb] text-white text-xs font-bold hover:bg-blue-700"
              >
                <Plus className="h-4 w-4 inline mr-1" />
                Join
              </Link>
            </div>
          </div>

          <div className="border-4 border-foreground bg-background shadow-[4px_4px_0px_0px_rgba(10,10,10,0.2)] p-4">
            <p className="text-sm font-bold text-muted-foreground mb-2">Tasks Due This Week</p>
            <div className="flex justify-between items-center">
              <p className="text-3xl font-black">{tasksCount}</p>
              {tasksCount > 2 && (
                <span className="px-2 py-1 bg-red-500 text-white text-xs font-bold rounded">overdue</span>
              )}
            </div>
          </div>

          <div className="border-4 border-foreground bg-background shadow-[4px_4px_0px_0px_rgba(10,10,10,0.2)] p-4">
            <p className="text-sm font-bold text-muted-foreground mb-2">Study Hours This Week</p>
            <p className="text-3xl font-black mb-2">{currentWeeklyHours.toFixed(1)}h</p>
            <div className="h-2 border-2 border-foreground bg-gray-200">
              <div
                className="h-full bg-[#2563eb]"
                style={{ width: `${Math.min((currentWeeklyHours / weeklyGoal) * 100, 100)}%` }}
              />
            </div>
            <p className="text-xs font-bold text-muted-foreground mt-1">Goal: {weeklyGoal}h</p>
          </div>

          <div className="border-4 border-foreground bg-background shadow-[4px_4px_0px_0px_rgba(10,10,10,0.2)] p-4">
            <p className="text-sm font-bold text-muted-foreground mb-2">AI Conversations</p>
            <div className="flex justify-between items-center">
              <p className="text-3xl font-black">{conversationsCount}</p>
              <Brain className="h-8 w-8 text-[#2563eb]" />
            </div>
          </div>
        </div>

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT COLUMN - 2/3 */}
          <div className="lg:col-span-2 space-y-6">
            {/* Due Soon */}
            <div className="border-4 border-foreground bg-background shadow-[6px_6px_0px_0px_rgba(10,10,10,0.2)] p-6">
              <h2 className="text-xl font-black mb-4">📋 Due Soon</h2>
              <div className="space-y-3">
                {upcomingTasks.length > 0 ? (
                  upcomingTasks.map((task, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 p-3 border-2 border-foreground bg-background hover:bg-gray-50"
                    >
                      <input type="checkbox" className="w-5 h-5 border-2 border-foreground cursor-pointer" />
                      <div className="flex-1">
                        <p className="font-bold text-sm">{task.title || "Task"}</p>
                        <span className="text-xs font-bold border border-foreground bg-blue-100 px-2 py-0.5 inline-block">
                          {task.subject || "General"}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-muted-foreground">{task.due_date || "Today"}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No upcoming tasks</p>
                )}
              </div>
            </div>

            {/* Recent Classes */}
            <div className="border-4 border-foreground bg-background shadow-[6px_6px_0px_0px_rgba(10,10,10,0.2)] p-6">
              <h2 className="text-xl font-black mb-4">📚 Recent Classes</h2>
              <div className="space-y-3">
                {recentClasses.length > 0 ? (
                  recentClasses.map((cls, i) => (
                    <div
                      key={i}
                      className="flex justify-between items-center p-3 border-2 border-foreground bg-background hover:bg-gray-50"
                    >
                      <div>
                        <p className="font-bold text-sm">{cls.name || "Class"}</p>
                        <p className="text-xs text-muted-foreground">{cls.instructor || "Instructor"}</p>
                      </div>
                      <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No recent classes</p>
                )}
              </div>
            </div>

            {/* Continue Learning */}
            <div className="border-4 border-foreground bg-background shadow-[6px_6px_0px_0px_rgba(10,10,10,0.2)] p-6">
              <h2 className="text-xl font-black mb-4">🤖 Continue Learning</h2>
              <div className="p-4 border-2 border-foreground bg-blue-50">
                <p className="font-bold text-sm mb-2">Last AI Conversation</p>
                <p className="text-sm text-muted-foreground mb-4">You were discussing calculus derivatives. Pick up where you left off.</p>
                <Link
                  href="/dashboard/tutor"
                  className="flex items-center gap-2 px-4 py-2 border-2 border-foreground bg-[#2563eb] text-white font-bold text-sm hover:bg-blue-700 w-fit"
                >
                  Resume <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN - 1/3 */}
          <div className="space-y-6">
            {/* Today's Focus */}
            <div className="border-4 border-foreground bg-background shadow-[6px_6px_0px_0px_rgba(10,10,10,0.2)] p-4">
              <h3 className="text-lg font-black mb-3">📅 Today's Focus</h3>
              <div className="space-y-2">
                {todaySchedule.length > 0 ? (
                  todaySchedule.map((session, i) => (
                    <div key={i} className="p-2 border-2 border-foreground bg-background text-xs">
                      <p className="font-black">{session.time}</p>
                      <p className="font-bold">{session.subject}</p>
                      <p className="text-muted-foreground">{session.duration}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-muted-foreground">No sessions scheduled</p>
                )}
              </div>
            </div>

            {/* AI Insight */}
            <div className="border-4 border-foreground bg-blue-50 shadow-[6px_6px_0px_0px_rgba(10,10,10,0.2)] p-4">
              <div className="flex gap-2">
                <Lightbulb className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-black text-sm mb-2">AI Insight</h3>
                  <p className="text-xs font-semibold text-muted-foreground">
                    You learn best visually — try drawing a diagram for your Chemistry notes today!
                  </p>
                </div>
              </div>
            </div>

            {/* Weekly Progress */}
            <div className="border-4 border-foreground bg-background shadow-[6px_6px_0px_0px_rgba(10,10,10,0.2)] p-4">
              <h3 className="text-lg font-black mb-3">📊 Weekly Progress</h3>
              <div className="space-y-2">
                {weeklyProgress.map((day, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <p className="font-bold w-8">{day.day}</p>
                    <div className="flex-1 h-4 border border-foreground mx-2 bg-gray-100">
                      <div className="h-full bg-[#2563eb]" style={{ width: `${(day.hours / 5) * 100}%` }} />
                    </div>
                    <p className="font-bold w-8 text-right">{day.hours}h</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* QUICK ACTIONS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Ask AI Tutor", icon: Brain, href: "/dashboard/tutor", key: "K" },
            { label: "New Note", icon: FileText, href: "/dashboard/notes", key: "N" },
            { label: "Add Task", icon: CheckCircle2, href: "/dashboard/tasks", key: "T" },
            { label: "Join Class", icon: BookOpen, href: "/dashboard/classes", key: "J" },
          ].map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="border-4 border-foreground bg-background shadow-[6px_6px_0px_0px_rgba(10,10,10,0.2)] p-4 hover:translate-x-1 hover:translate-y-1 transition-transform text-center hover:shadow-[8px_8px_0px_0px_rgba(10,10,10,0.2)]"
            >
              <action.icon className="h-8 w-8 mx-auto mb-2 text-[#2563eb]" />
              <p className="font-black text-sm mb-2">{action.label}</p>
              <span className="text-xs font-bold border border-foreground bg-gray-100 px-2 py-0.5 inline-block">
                Cmd+{action.key}
              </span>
            </Link>
          ))}
        </div>

        {/* GETTING STARTED CHECKLIST */}
        <div className="border-4 border-foreground bg-background shadow-[6px_6px_0px_0px_rgba(10,10,10,0.2)]">
          <div className="p-6 border-b-4 border-foreground">
            <h2 className="text-xl font-black">🚀 Getting Started</h2>
          </div>
          <div className="p-6 space-y-3">
            {[
              "Complete your learning profile",
              "Join or create your first class",
              "Have your first AI tutoring session",
              "Create your first note",
              "Set up your study schedule",
            ].map((item, i) => (
              <label key={i} className="flex items-center gap-3 p-3 border-2 border-foreground bg-background cursor-pointer hover:bg-gray-50">
                <input type="checkbox" className="w-5 h-5 border-2 border-foreground cursor-pointer accent-[#2563eb]" />
                <span className="font-bold text-sm">{item}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}