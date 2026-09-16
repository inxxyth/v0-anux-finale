"use client"

import type { User } from "@supabase/supabase-js"
import Link from "next/link"
import { usePathname } from "next/navigation"
import type { LucideIcon } from "lucide-react"
import { BarChart3, BookOpen, Brain, Calendar, CreditCard, FileText, GraduationCap, Home, Settings, Sparkles, User as UserIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface Profile { id: string; email: string | null; full_name: string | null; subscription_status: string | null; subscription_plan: string | null; user_role?: 'student' | 'teacher'; role_selected?: boolean }
type NavItem = { href: string; label: string; icon: LucideIcon }

const getNavItems = (role?: 'student' | 'teacher'): NavItem[] => {
  const common = [
    { href: "/dashboard", label: "Overview", icon: Home },
    { href: "/dashboard/tutor", label: "AI Tutor", icon: Brain },
    { href: "/dashboard/planner", label: "Study Planner", icon: Calendar },
    { href: "/dashboard/notes", label: "Notes", icon: FileText },
    { href: "/dashboard/ai-notes", label: "AI Notes", icon: Sparkles },
    { href: "/dashboard/profile", label: "Profile", icon: UserIcon },
    { href: "/dashboard/settings", label: "Settings", icon: Settings },
  ]
  return role === 'student'
    ? [common[0], { href: "/dashboard/classes", label: "Classes", icon: BookOpen }, { href: "/dashboard/grades", label: "Grades", icon: BarChart3 }, ...common.slice(1), { href: "/dashboard/billing", label: "Billing", icon: CreditCard }]
    : role === 'teacher'
      ? [common[0], { href: "/dashboard/classes", label: "My Classes", icon: BookOpen }, { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 }, { href: "/dashboard/ai-tools", label: "AI Tools", icon: Brain }, ...common.slice(1), { href: "/dashboard/billing", label: "Billing", icon: CreditCard }]
      : common
}

export function DashboardSidebar({ user: _user, profile }: { user: User; profile: Profile | null }) {
  const pathname = usePathname()
  return <aside className="hidden w-72 shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex"><div className="flex h-20 items-center px-7"><Link href="/" className="flex items-center gap-3"><div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm"><GraduationCap className="size-5" /></div><div><span className="text-base font-semibold tracking-tight">Anux</span><span className="ml-1 text-xs text-muted-foreground">Learning</span></div></Link></div><div className="px-4"><p className="px-3 pb-3 pt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Workspace</p><nav className="flex flex-col gap-1">{getNavItems(profile?.user_role).map((item) => { const Icon = item.icon; const active = pathname === item.href; return <Link key={item.href} href={item.href} className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors", active ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground")}><Icon className="size-[18px]" />{item.label}</Link> })}</nav></div><div className="mt-auto p-4"><div className="rounded-2xl border border-sidebar-border bg-background/70 p-4"><p className="text-sm font-semibold">{profile?.subscription_plan ? <span className="capitalize">{profile.subscription_plan} plan</span> : "Free plan"}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{profile?.subscription_status === "active" ? "Your subscription is active" : "Unlock more learning tools"}</p>{profile?.subscription_status !== "active" && <Link href="/dashboard/billing" className="mt-3 inline-flex text-xs font-semibold text-primary hover:underline">Upgrade plan <span className="ml-1">→</span></Link>}</div></div></aside>
}
