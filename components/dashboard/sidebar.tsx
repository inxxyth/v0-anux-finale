"use client"

import type { User } from "@supabase/supabase-js"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  GraduationCap,
  Home,
  BookOpen,
  Brain,
  Calendar,
  FileText,
  Settings,
  CreditCard,
  BarChart3,
  Sparkles,
  Layers,
  ClipboardList,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface Profile {
  id: string
  email: string | null
  full_name: string | null
  subscription_status: string | null
  subscription_plan: string | null
}

const navItems = [
  { href: "/dashboard", label: "Overview", icon: Home },
  { href: "/dashboard/classes", label: "Classes", icon: BookOpen },
  { href: "/dashboard/ai-tutor", label: "AI Tutor", icon: Brain },
  { href: "/dashboard/notes", label: "AI Notes", icon: FileText },
  { href: "/dashboard/flashcards", label: "Flashcards", icon: Layers },
  { href: "/dashboard/planner", label: "Study Planner", icon: Calendar },
  { href: "/dashboard/quizzes", label: "Quizzes", icon: Sparkles },
  { href: "/dashboard/mock-exams", label: "Mock Exams", icon: ClipboardList },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/billing", label: "Billing", icon: CreditCard },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
]

export function DashboardSidebar({
  user,
  profile,
}: {
  user: User | null
  profile: Profile | null
}) {
  const pathname = usePathname()

  return (
    <aside className="hidden w-64 flex-col border-r-4 border-foreground bg-background md:flex">
      <div className="flex h-16 items-center gap-2 border-b-4 border-foreground px-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center border-4 border-foreground bg-primary shadow-[4px_4px_0px_0px_#0a0a0a]">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <span className="text-lg font-black">Anux</span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 border-4 px-3 py-2 font-medium transition-all",
                isActive
                  ? "border-foreground bg-primary text-white shadow-[4px_4px_0px_0px_#0a0a0a]"
                  : "border-transparent hover:border-foreground hover:bg-secondary",
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="border-t-4 border-foreground p-4">
        <div className="border-4 border-foreground bg-secondary p-3 shadow-[4px_4px_0px_0px_#0a0a0a]">
          <p className="text-sm font-bold">
            {profile?.subscription_plan ? (
              <span className="capitalize">{profile.subscription_plan} Plan</span>
            ) : (
              "Free Trial"
            )}
          </p>
          <p className="text-xs text-muted-foreground">
            {profile?.subscription_status === "active" ? "Active subscription" : "Upgrade for full access"}
          </p>
          {profile?.subscription_status !== "active" && (
            <Link
              href="/dashboard/billing"
              className="mt-2 inline-block text-xs font-bold text-primary underline underline-offset-2"
            >
              Upgrade to Pro
            </Link>
          )}
        </div>
      </div>
    </aside>
  )
}
