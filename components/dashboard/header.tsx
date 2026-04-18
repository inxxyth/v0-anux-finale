"use client"

import type { User } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { LogOut, UserIcon, Settings, Menu, Search } from "lucide-react"
import { useState } from "react"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { MobileSidebar } from "./mobile-sidebar"

interface Profile {
  id: string
  email: string | null
  full_name: string | null
  subscription_status: string | null
  subscription_plan: string | null
}

export function DashboardHeader({
  user,
  profile,
}: {
  user: User
  profile: Profile | null
}) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const handleLogout = async () => {
    setIsLoading(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/")
  }

  const openCommandPalette = () => {
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true, bubbles: true }))
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true }))
  }

  const displayName = profile?.full_name || user.email?.split("@")[0] || "User"
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  return (
    <header className="flex h-16 items-center justify-between border-b-4 border-foreground bg-background px-4 md:px-6">
      <div className="flex items-center gap-4">
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="border-4 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a] md:hidden bg-transparent"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0">
            <MobileSidebar user={user} profile={profile} />
          </SheetContent>
        </Sheet>
        <h1 className="text-xl font-bold">Dashboard</h1>

        <button
          type="button"
          onClick={openCommandPalette}
          className="hidden items-center gap-2 border-2 border-foreground/20 bg-secondary px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground md:flex"
        >
          <Search className="h-3.5 w-3.5" />
          <span>Search…</span>
          <span className="ml-1 flex items-center gap-0.5">
            <kbd className="rounded border border-foreground/20 px-1 py-0.5 text-[10px] font-bold">⌘</kbd>
            <kbd className="rounded border border-foreground/20 px-1 py-0.5 text-[10px] font-bold">K</kbd>
          </span>
        </button>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          onClick={openCommandPalette}
          className="border-4 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a] md:hidden bg-transparent"
          aria-label="Open search"
        >
          <Search className="h-4 w-4" />
        </Button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            className="h-10 gap-2 border-4 border-foreground px-2 shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all bg-transparent"
          >
            <div className="flex h-7 w-7 items-center justify-center border-2 border-foreground bg-primary text-xs font-bold text-white">
              {initials}
            </div>
            <span className="hidden font-medium md:inline-block">{displayName}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 border-4 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a]">
          <div className="px-2 py-1.5">
            <p className="text-sm font-bold">{displayName}</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
          <DropdownMenuSeparator className="bg-foreground" />
          <DropdownMenuItem asChild className="cursor-pointer font-medium">
            <a href="/dashboard/settings">
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </a>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="cursor-pointer font-medium">
            <a href="/dashboard">
              <UserIcon className="mr-2 h-4 w-4" />
              Profile
            </a>
          </DropdownMenuItem>
          <DropdownMenuSeparator className="bg-foreground" />
          <DropdownMenuItem onClick={handleLogout} disabled={isLoading} className="cursor-pointer font-medium">
            <LogOut className="mr-2 h-4 w-4" />
            {isLoading ? "Signing out..." : "Sign out"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      </div>
    </header>
  )
}
