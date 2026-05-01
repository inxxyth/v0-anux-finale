"use client"

import type { User } from "@supabase/supabase-js"
import Link from "next/link"
import { usePathname } from "next/navigation"
import type { LucideIcon } from "lucide-react"
import { GraduationCap, Home, BookOpen, Brain, Calendar, FileText, Settings, CreditCard, BarChart3, User as UserIcon, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

interface Profile {
  id: string
  email: string | null
  full_name: string | null
  subscription_status: string | null
  subscription_plan: string | null
  user_role?: 'student' | 'teacher'
  role_selected?: boolean
}

type NavItem = { href: string; label: string; icon: LucideIcon; badge?: string }

const getNavItems = (userRole?: 'student' | 'teacher'): NavItem[] => {
  const baseItems: NavItem[] = [
    { href: "/dashboard", label: "Overview", icon: Home },
    { href: "/dashboard/tutor", label: "AI Tutor", icon: Brain },
    { href: "/dashboard/planner", label: "Study Planner", icon: Calendar },
    { href: "/dashboard/notes", label: "Notes", icon: FileText },
    { href: "/dashboard/ai-notes", label: "AI Notes", icon: Sparkles },
    { href: "/dashboard/profile", label: "Profile", icon: UserIcon },
    { href: "/dashboard/settings", label: "Settings", icon: Settings },
  ];

  if (userRole === 'student') {
    return [
      ...baseItems.slice(0, 1), // Overview
      { href: "/dashboard/classes", label: "Classes", icon: BookOpen },
      { href: "/dashboard/grades", label: "Grades", icon: BarChart3 },
      ...baseItems.slice(3), // AI Tutor, Study Planner, Notes, Profile, Settings
      { href: "/dashboard/billing", label: "Billing", icon: CreditCard },
    ];
  } else if (userRole === 'teacher') {
    return [
      ...baseItems.slice(0, 1), // Overview
      { href: "/dashboard/classes", label: "My Classes", icon: BookOpen },
      { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
      { href: "/dashboard/ai-tools", label: "AI Tools", icon: Brain },
      ...baseItems.slice(3), // AI Tutor, Study Planner, Notes, Profile, Settings
      { href: "/dashboard/billing", label: "Billing", icon: CreditCard },
    ];
  }

  return baseItems;
};

export function DashboardSidebar({
  user,
  profile,
}: {
  user: User
  profile: Profile | null
}) {
  const pathname = usePathname()
  const navItems = getNavItems(profile?.user_role)

  return (
    <aside className="hidden w-64 flex-col border-r-4 border-foreground bg-background md:flex">
      <div className="flex h-16 items-center gap-2 border-b-4 border-foreground px-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center border-4 border-foreground bg-primary shadow-[4px_4px_0px_0px_#0a0a0a]">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <span className="text-lg font-bold">Anux</span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href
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
              {item.badge && (
                <span className="ml-auto border-2 border-foreground bg-accent px-1.5 py-0.5 text-xs font-bold text-white">
                  {item.badge}
                </span>
              )}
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
              "Free Plan"
            )}
          </p>
          <p className="text-xs text-muted-foreground">
            {profile?.subscription_status === "active" ? "Active subscription" : "Upgrade for more features"}
          </p>
          {profile?.subscription_status !== "active" && (
            <Link
              href="/dashboard/billing"
              className="mt-2 inline-block text-xs font-bold text-primary underline underline-offset-2"
            >
              Upgrade now
            </Link>
          )}
        </div>
      </div>
    </aside>
  )
}
