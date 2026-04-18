"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, BookOpen, Brain, FileText, Settings } from "lucide-react"
import { cn } from "@/lib/utils"

const mobileNav = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/dashboard/classes", label: "Classes", icon: BookOpen },
  { href: "/dashboard/tutor", label: "Tutor", icon: Brain },
  { href: "/dashboard/notes", label: "Notes", icon: FileText },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
]

export function MobileBottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t-4 border-foreground bg-background md:hidden">
      <div className="flex items-stretch">
        {mobileNav.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-1 flex-col items-center gap-0.5 px-1 py-2.5 text-[10px] font-bold transition-colors sm:text-xs",
                isActive ? "bg-primary text-white" : "text-muted-foreground hover:bg-secondary hover:text-foreground",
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
