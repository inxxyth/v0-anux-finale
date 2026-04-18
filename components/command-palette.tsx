"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import {
  Home,
  BookOpen,
  Brain,
  Calendar,
  FileText,
  CreditCard,
  Settings,
  Plus,
  Sparkles,
  Hash,
} from "lucide-react"

const quickActions = [
  { label: "New Note", icon: Plus, href: "/dashboard/notes?new=true", group: "actions" },
  { label: "Ask AI Tutor", icon: Sparkles, href: "/dashboard/tutor", group: "actions" },
  { label: "Add Study Task", icon: Plus, href: "/dashboard/planner?new=true", group: "actions" },
  { label: "Create Class", icon: Plus, href: "/dashboard/classes?new=true", group: "actions" },
]

const pages = [
  { label: "Dashboard", icon: Home, href: "/dashboard", group: "pages" },
  { label: "Classes", icon: BookOpen, href: "/dashboard/classes", group: "pages" },
  { label: "AI Tutor", icon: Brain, href: "/dashboard/tutor", group: "pages" },
  { label: "Study Planner", icon: Calendar, href: "/dashboard/planner", group: "pages" },
  { label: "Notes", icon: FileText, href: "/dashboard/notes", group: "pages" },
  { label: "Billing", icon: CreditCard, href: "/dashboard/billing", group: "pages" },
  { label: "Settings", icon: Settings, href: "/dashboard/settings", group: "pages" },
]

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  const toggle = useCallback(() => setOpen((v) => !v), [])

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || e.key === "/") {
        if (e.key === "/" && (e.target as HTMLElement).tagName === "INPUT") return
        if (e.key === "/" && (e.target as HTMLElement).tagName === "TEXTAREA") return
        e.preventDefault()
        toggle()
      }
    }
    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [toggle])

  const run = (href: string) => {
    setOpen(false)
    router.push(href)
  }

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <style>{`
        [cmdk-dialog] > div {
          border: 4px solid var(--foreground) !important;
          border-radius: 0 !important;
          box-shadow: 8px 8px 0px 0px #000000 !important;
        }
        [cmdk-input] {
          border-bottom: 4px solid var(--foreground) !important;
          border-radius: 0 !important;
          font-family: inherit !important;
          font-weight: 600 !important;
        }
        [cmdk-item] {
          border-radius: 0 !important;
          font-family: inherit !important;
        }
        [cmdk-item][aria-selected="true"] {
          background: var(--primary) !important;
          color: white !important;
        }
        [cmdk-group-heading] {
          font-family: inherit !important;
          font-weight: 900 !important;
          text-transform: uppercase !important;
          font-size: 10px !important;
          letter-spacing: 0.1em !important;
        }
        [cmdk-separator] {
          background: var(--foreground) !important;
          opacity: 0.15 !important;
        }
      `}</style>
      <CommandInput placeholder="Search pages, notes, quick actions…" />
      <CommandList>
        <CommandEmpty className="py-8 text-center">
          <Hash className="mx-auto mb-2 h-8 w-8 opacity-30" />
          <p className="font-bold">No results found.</p>
        </CommandEmpty>

        <CommandGroup heading="Quick Actions">
          {quickActions.map((action) => (
            <CommandItem
              key={action.label}
              value={action.label}
              onSelect={() => run(action.href)}
              className="gap-3 font-medium"
            >
              <div className="flex h-7 w-7 items-center justify-center border-2 border-foreground bg-primary">
                <action.icon className="h-4 w-4 text-white" />
              </div>
              {action.label}
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Pages">
          {pages.map((page) => (
            <CommandItem
              key={page.label}
              value={page.label}
              onSelect={() => run(page.href)}
              className="gap-3 font-medium"
            >
              <div className="flex h-7 w-7 items-center justify-center border-2 border-foreground bg-secondary">
                <page.icon className="h-4 w-4" />
              </div>
              {page.label}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>

      <div className="flex items-center justify-between border-t-2 border-foreground/20 px-4 py-2">
        <p className="text-xs font-medium text-muted-foreground">
          <kbd className="rounded border-2 border-foreground/30 px-1.5 py-0.5 text-[10px] font-bold">⌘K</kbd> to open ·{" "}
          <kbd className="rounded border-2 border-foreground/30 px-1.5 py-0.5 text-[10px] font-bold">↑↓</kbd> navigate ·{" "}
          <kbd className="rounded border-2 border-foreground/30 px-1.5 py-0.5 text-[10px] font-bold">↵</kbd> select
        </p>
      </div>
    </CommandDialog>
  )
}
