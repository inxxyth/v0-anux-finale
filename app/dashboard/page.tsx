import { createClient } from "@/lib/supabase/server"
import { BookOpen, Brain, Calendar, FileText, TrendingUp, Clock } from "lucide-react"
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

  const displayName = profile?.full_name || user?.email?.split("@")[0] || "there"

  const quickActions = [
    { href: "/dashboard/classes", label: "Classes", icon: BookOpen, color: "bg-primary" },
    { href: "/dashboard/ai-tutor", label: "AI Tutor", icon: Brain, color: "bg-accent", badge: "Soon" },
    { href: "/dashboard/planner", label: "Study Planner", icon: Calendar, color: "bg-primary" },
    { href: "/dashboard/notes", label: "Notes", icon: FileText, color: "bg-accent" },
  ]

  const stats = [
    { label: "Classes Enrolled", value: "0", icon: BookOpen },
    { label: "Study Hours", value: "0", icon: Clock },
    { label: "Progress", value: "0%", icon: TrendingUp },
  ]

  return (
    <div className="space-y-8">
      <div className="border-4 border-foreground bg-background p-6 shadow-[6px_6px_0px_0px_#0a0a0a]">
        <h2 className="text-2xl font-black md:text-3xl">Welcome back, {displayName}!</h2>
        <p className="mt-1 text-muted-foreground">
          {profile?.subscription_status === "active"
            ? `You're on the ${profile.subscription_plan} plan. Keep learning!`
            : "Start your learning journey today."}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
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

      <div>
        <h3 className="mb-4 text-xl font-bold">Quick Actions</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="group relative flex flex-col items-center gap-3 border-4 border-foreground bg-background p-6 shadow-[6px_6px_0px_0px_#0a0a0a] transition-all hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[3px_3px_0px_0px_#0a0a0a]"
            >
              {action.badge && (
                <div className="absolute -right-2 -top-2 border-2 border-foreground bg-accent px-2 py-0.5 text-xs font-bold text-white">
                  {action.badge}
                </div>
              )}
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

      <div className="border-4 border-foreground bg-background p-6 shadow-[6px_6px_0px_0px_#0a0a0a]">
        <h3 className="mb-4 text-xl font-bold">Getting Started</h3>
        <div className="space-y-3">
          <div className="flex items-center gap-3 border-4 border-foreground p-3">
            <div className="flex h-8 w-8 items-center justify-center border-2 border-foreground bg-primary text-sm font-bold text-white">
              1
            </div>
            <span>Explore your dashboard and familiarize yourself with the tools</span>
          </div>
          <div className="flex items-center gap-3 border-4 border-foreground p-3">
            <div className="flex h-8 w-8 items-center justify-center border-2 border-foreground bg-secondary text-sm font-bold">
              2
            </div>
            <span>Create or join a class to start learning</span>
          </div>
          <div className="flex items-center gap-3 border-4 border-foreground p-3">
            <div className="flex h-8 w-8 items-center justify-center border-2 border-foreground bg-secondary text-sm font-bold">
              3
            </div>
            <span>Set up your study planner to stay organized</span>
          </div>
        </div>
      </div>
    </div>
  )
}
