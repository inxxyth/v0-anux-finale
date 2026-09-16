"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { BarChart3, BookOpen, CheckCircle2, ChevronRight, CircleHelp, FileText, Flame, LayoutDashboard, MessageSquare, Sparkles, Users, Zap } from "lucide-react"

const previews = {
  teacher: {
    label: "Teacher workspace",
    title: "Your whole classroom, at a glance.",
    description: "See momentum, surface students who need support, and move from insight to action in seconds.",
    nav: ["Overview", "My classes", "Assignments", "Students"],
    stats: [["28", "students active"], ["12", "to review"], ["86%", "class progress"]],
  },
  student: {
    label: "Student workspace",
    title: "A learning plan that moves with you.",
    description: "Know what to do next, understand your progress, and get unstuck without waiting for office hours.",
    nav: ["Overview", "My learning", "Assignments", "AI tutor"],
    stats: [["8", "day streak"], ["4", "tasks this week"], ["92%", "course progress"]],
  },
} as const

const hotspots = [
  { id: "pulse", label: "Live class pulse", icon: BarChart3, detail: "A quick read on participation, completion, and where attention is needed." },
  { id: "tasks", label: "Next best actions", icon: Zap, detail: "Anux turns signals into a focused list so the next step is always clear." },
  { id: "support", label: "Human + AI support", icon: MessageSquare, detail: "Keep feedback personal while AI handles repetitive explanations and nudges." },
]

export function DashboardShowcase() {
  const [role, setRole] = useState<keyof typeof previews>("teacher")
  const [activeHotspot, setActiveHotspot] = useState(hotspots[0].id)
  const preview = previews[role]
  const hotspot = hotspots.find((item) => item.id === activeHotspot) ?? hotspots[0]

  return (
    <section id="explore" className="border-b border-border bg-background py-24 md:py-32">
      <div className="container mx-auto px-5 md:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Take a tour before you join</p>
          <h2 className="mt-4 text-4xl font-semibold tracking-[-0.045em] md:text-6xl">Everything you need. Nothing you have to hunt for.</h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">Explore the real Anux workflow — from the first morning check-in to the moment a student finds their next breakthrough.</p>
        </div>

        <div className="mx-auto mt-12 flex w-fit rounded-xl border border-border bg-card p-1 shadow-sm" role="tablist" aria-label="Preview Anux by role">
          {(Object.keys(previews) as Array<keyof typeof previews>).map((item) => (
            <button key={item} role="tab" aria-selected={role === item} onClick={() => setRole(item)} className={`rounded-lg px-5 py-2.5 text-sm font-semibold capitalize transition ${role === item ? "bg-foreground text-background shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>{item} view</button>
          ))}
        </div>

        <div className="mt-12 grid items-start gap-8 lg:grid-cols-[1fr_300px]">
          <motion.div key={role} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="overflow-hidden rounded-3xl border border-border bg-card shadow-2xl shadow-primary/10">
            <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-5 py-4"><span className="size-2.5 rounded-full bg-rose-400" /><span className="size-2.5 rounded-full bg-amber-400" /><span className="size-2.5 rounded-full bg-emerald-400" /><div className="ml-3 flex-1 rounded-md bg-background px-3 py-1.5 text-xs text-muted-foreground">app.anuxlearning.com / dashboard</div></div>
            <div className="grid min-h-[510px] grid-cols-[76px_1fr] md:grid-cols-[190px_1fr]">
              <aside className="border-r border-border bg-muted/20 p-3 md:p-5"><div className="mb-12 flex items-center gap-2"><div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Sparkles className="size-4" /></div><span className="hidden text-sm font-bold md:block">ANUX</span></div><div className="flex flex-col gap-3">{preview.nav.map((item, index) => <button key={item} onClick={() => setActiveHotspot(hotspots[index % hotspots.length].id)} className={`flex items-center gap-3 rounded-lg px-2 py-2 text-left text-xs font-medium transition md:px-3 ${index === 0 ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-background hover:text-foreground"}`}><span className="flex size-6 items-center justify-center rounded-md bg-background"><LayoutDashboard className="size-3.5" /></span><span className="hidden md:block">{item}</span></button>)}</div><div className="mt-16 hidden rounded-xl border border-border bg-background p-3 md:block"><CircleHelp className="size-4 text-primary" /><p className="mt-3 text-xs font-semibold">Need a hand?</p><p className="mt-1 text-[11px] leading-4 text-muted-foreground">Ask Anux anything.</p></div></aside>
              <div className="p-5 md:p-9"><div className="flex items-start justify-between"><div><p className="text-xs font-medium text-muted-foreground">Monday, October 14</p><h3 className="mt-2 text-2xl font-semibold tracking-tight">Good morning, Alex</h3></div><div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary"><Sparkles className="size-5" /></div></div><div className="mt-8 grid gap-3 sm:grid-cols-3">{preview.stats.map(([value, label]) => <button key={label} onClick={() => setActiveHotspot(label.includes("student") ? "pulse" : label.includes("review") || label.includes("tasks") ? "tasks" : "support")} className="rounded-xl border border-border bg-background p-4 text-left transition hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md"><div className="text-2xl font-semibold">{value}</div><div className="mt-1 text-xs text-muted-foreground">{label}</div></button>)}</div><div className="mt-5 grid gap-5 xl:grid-cols-[1.25fr_.75fr]"><div className="rounded-2xl border border-border bg-background p-5"><div className="flex items-center justify-between"><div><p className="text-sm font-semibold">{role === "teacher" ? "Class momentum" : "Your study rhythm"}</p><p className="mt-1 text-xs text-muted-foreground">Last 14 days</p></div><BarChart3 className="size-5 text-primary" /></div><div className="mt-8 flex h-32 items-end gap-2">{[35, 52, 44, 61, 48, 72, 67, 84, 76, 92, 86, 100, 88, 96].map((height, index) => <button key={index} aria-label={`Day ${index + 1}, ${height}%`} onClick={() => setActiveHotspot("pulse")} className={`flex-1 rounded-t-md transition hover:opacity-80 ${index > 8 ? "bg-primary" : "bg-primary/20"}`} style={{ height: `${height}%` }} />)}</div><div className="mt-3 flex justify-between text-[11px] text-muted-foreground"><span>Oct 1</span><span>Today</span></div></div><div className="rounded-2xl border border-border bg-background p-5"><div className="flex items-center justify-between"><p className="text-sm font-semibold">Up next</p><ChevronRight className="size-4 text-muted-foreground" /></div><div className="mt-5 flex flex-col gap-4">{(role === "teacher" ? [[FileText, "Review 8 submissions"], [Users, "Check in with Jordan"], [BookOpen, "Plan algebra workshop"]] : [[BookOpen, "Complete algebra lesson"], [MessageSquare, "Ask AI tutor a question"], [CheckCircle2, "Review your flashcards"]]).map(([Icon, text]) => <button key={String(text)} onClick={() => setActiveHotspot("tasks")} className="flex items-center gap-3 text-left text-xs font-medium hover:text-primary"><span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="size-4" /></span><span className="flex-1">{String(text)}</span><ChevronRight className="size-3.5 text-muted-foreground" /></button>)}</div></div></div></div>
            </div>
          </motion.div>

          <div className="flex flex-col gap-3">
            <div className="mb-3"><p className="text-sm font-semibold text-primary">{preview.label}</p><h3 className="mt-2 text-2xl font-semibold tracking-tight">{preview.title}</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{preview.description}</p></div>
            {hotspots.map((item) => <button key={item.id} onClick={() => setActiveHotspot(item.id)} className={`rounded-2xl border p-4 text-left transition ${activeHotspot === item.id ? "border-primary bg-primary/5 shadow-sm" : "border-border bg-card hover:border-primary/40"}`}><div className="flex items-center gap-3"><span className={`flex size-9 items-center justify-center rounded-lg ${activeHotspot === item.id ? "bg-primary text-primary-foreground" : "bg-muted text-primary"}`}><item.icon className="size-4" /></span><span className="text-sm font-semibold">{item.label}</span></div>{activeHotspot === item.id && <p className="mt-3 pl-12 text-xs leading-5 text-muted-foreground">{item.detail}</p>}</button>)}
            <div className="mt-3 flex items-center gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4"><Flame className="size-5 text-emerald-600" /><p className="text-xs leading-5 text-muted-foreground"><span className="font-semibold text-foreground">Built for real days.</span> No empty screens, no busywork theatre — just the next useful thing.</p></div>
          </div>
        </div>
      </div>
    </section>
  )
}
