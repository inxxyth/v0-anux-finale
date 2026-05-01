"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, BookOpen, Brain, FileText, Settings, BarChart3, TrendingUp, Sparkles } from "lucide-react"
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

interface MobileBottomNavProps {
  profile: Profile | null
}

const getMobileNav = (userRole?: 'student' | 'teacher') => {
  const baseNav = [
    { href: "/dashboard", label: "Home", icon: Home },
    { href: "/dashboard/classes", label: "Classes", icon: BookOpen },
    { href: "/dashboard/tutor", label: "Tutor", icon: Brain },
    { href: "/dashboard/ai-notes", label: "AI", icon: Sparkles },
    { href: "/dashboard/settings", label: "Settings", icon: Settings },
  ]

  if (userRole === 'student') {
    return [
      { href: "/dashboard", label: "Home", icon: Home },
      { href: "/dashboard/classes", label: "Classes", icon: BookOpen },
      { href: "/dashboard/grades", label: "Grades", icon: TrendingUp },
      { href: "/dashboard/ai-notes", label: "AI", icon: Sparkles },
      { href: "/dashboard/settings", label: "Settings", icon: Settings },
    ]
  } else if (userRole === 'teacher') {
    return [
      { href: "/dashboard", label: "Home", icon: Home },
      { href: "/dashboard/classes", label: "Classes", icon: BookOpen },
      { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
      { href: "/dashboard/ai-notes", label: "AI", icon: Sparkles },
      { href: "/dashboard/settings", label: "Settings", icon: Settings },
    ]
  }

  return baseNav
}

export function MobileBottomNav({ profile }: MobileBottomNavProps) {
  const pathname = usePathname()
  const mobileNav = getMobileNav(profile?.user_role)

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t-2 border-border bg-background md:hidden">
      <div className="flex items-stretch">
        {mobileNav.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-1 flex-col items-center gap-0.5 px-1 py-2.5 text-[10px] font-medium transition-colors sm:text-xs",
                isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground",
              )}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              <span className="leading-tight">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
