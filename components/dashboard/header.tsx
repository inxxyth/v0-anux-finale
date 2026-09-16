"use client"

import type { User } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { LogOut, Menu, Search, Settings, UserIcon } from "lucide-react"
import { useState } from "react"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { MobileSidebar } from "./mobile-sidebar"

interface Profile { id: string; email: string | null; full_name: string | null; subscription_status: string | null; subscription_plan: string | null }

export function DashboardHeader({ user, profile }: { user: User; profile: Profile | null }) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const handleLogout = async () => { setIsLoading(true); await createClient().auth.signOut(); router.push("/") }
  const openCommandPalette = () => { document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true, bubbles: true })); document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true })) }
  const displayName = profile?.full_name || user.email?.split("@")[0] || "User"
  const initials = displayName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
  return <header className="flex h-20 items-center justify-between border-b border-border bg-background/80 px-4 backdrop-blur md:px-8"><div className="flex items-center gap-4"><Sheet><SheetTrigger asChild><Button variant="outline" size="icon" className="rounded-xl md:hidden" aria-label="Open navigation"><Menu className="size-5" /></Button></SheetTrigger><SheetContent side="left" className="w-72 p-0"><SheetTitle className="sr-only">Navigation</SheetTitle><MobileSidebar user={user} profile={profile} /></SheetContent></Sheet><div><p className="text-xs font-medium text-muted-foreground">Anux Learning</p><h1 className="text-lg font-semibold tracking-tight">Dashboard</h1></div><button type="button" onClick={openCommandPalette} className="hidden items-center gap-2 rounded-xl border border-border bg-muted/50 px-3 py-2 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground lg:flex"><Search className="size-4" /><span>Search anything</span><kbd className="ml-4 rounded-md border border-border bg-background px-1.5 py-0.5 text-[10px] font-semibold">⌘ K</kbd></button></div><div className="flex items-center gap-2"><Button variant="ghost" size="icon" onClick={openCommandPalette} className="rounded-xl lg:hidden" aria-label="Open search"><Search className="size-4" /></Button><DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" className="h-11 gap-3 rounded-xl px-2 hover:bg-muted"><div className="flex size-9 items-center justify-center rounded-xl bg-primary text-xs font-semibold text-primary-foreground">{initials}</div><span className="hidden text-sm font-medium md:inline">{displayName}</span><span className="hidden text-muted-foreground md:inline">⌄</span></Button></DropdownMenuTrigger><DropdownMenuContent align="end" className="w-56 rounded-xl"><div className="px-2 py-2"><p className="text-sm font-semibold">{displayName}</p><p className="truncate text-xs text-muted-foreground">{user.email}</p></div><DropdownMenuSeparator /><DropdownMenuItem asChild><a href="/dashboard/settings"><Settings className="mr-2 size-4" />Settings</a></DropdownMenuItem><DropdownMenuItem asChild><a href="/dashboard/profile"><UserIcon className="mr-2 size-4" />Profile</a></DropdownMenuItem><DropdownMenuSeparator /><DropdownMenuItem onClick={handleLogout} disabled={isLoading}><LogOut className="mr-2 size-4" />{isLoading ? "Signing out..." : "Sign out"}</DropdownMenuItem></DropdownMenuContent></DropdownMenu></div></header>
}
