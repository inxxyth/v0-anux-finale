"use client"

import Link from "next/link"
import { useState } from "react"
import { motion } from "framer-motion"
import { ArrowRight, Brain, Check, Play, Sparkles, Users, WandSparkles } from "lucide-react"
import { Button } from "@/components/ui/button"

const modes = {
  teacher: { eyebrow: "For teachers", title: "Make every lesson feel", accent: "intentional.", body: "Plan faster, see who needs help, and give every student a clearer path forward — without adding another tab to your day.", cta: "Build my classroom", stats: [["4.8h", "saved weekly"], ["92%", "student visibility"]] },
  student: { eyebrow: "For students", title: "Learn with a plan that", accent: "adapts to you.", body: "Turn scattered notes into momentum with an AI tutor, focused study plans, and feedback that meets you exactly where you are.", cta: "Start learning free", stats: [["3.2×", "more practice"], ["89%", "feel on track"]] },
}

export function HeroNew() {
  const [mode, setMode] = useState<keyof typeof modes>("teacher")
  const content = modes[mode]
  return (
    <section className="relative overflow-hidden border-b border-border bg-background pb-20 pt-14 md:pb-28 md:pt-24">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_20%,hsl(var(--primary)/0.16),transparent_32%),linear-gradient(120deg,transparent_30%,hsl(var(--accent)/0.55),transparent_70%)]" />
      <div className="pointer-events-none absolute right-[8%] top-24 size-56 rounded-full border border-primary/20 md:size-96" />
      <div className="pointer-events-none absolute right-[15%] top-40 size-40 rounded-full border border-primary/10 md:size-64" />
      <div className="container relative mx-auto px-5 md:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6 }}>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-2 text-sm font-medium text-primary"><Sparkles className="size-4" /> The classroom, reimagined</div>
            <div className="mb-8 flex w-fit rounded-xl border border-border bg-card p-1 shadow-sm" role="tablist" aria-label="Choose your role">
              {(Object.keys(modes) as Array<keyof typeof modes>).map((item) => <button key={item} role="tab" aria-selected={mode === item} onClick={() => setMode(item)} className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize transition ${mode === item ? "bg-foreground text-background shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>{item}</button>)}
            </div>
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-primary">{content.eyebrow}</p>
            <h1 className="max-w-2xl text-5xl font-semibold leading-[.98] tracking-[-0.055em] text-foreground md:text-7xl">{content.title}{" "}<span className="text-primary">{content.accent}</span></h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-muted-foreground md:text-xl">{content.body}</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row"><Button size="lg" asChild className="h-13 rounded-xl px-6 text-base shadow-lg shadow-primary/20"><Link href="/auth/signup">{content.cta}<ArrowRight data-icon="inline-end" /></Link></Button><Button size="lg" variant="outline" asChild className="h-13 rounded-xl px-6 text-base"><Link href="#explore"><Play data-icon="inline-start" /> Explore the workspace</Link></Button></div>
            <div className="mt-10 flex gap-10 border-t border-border pt-7">{content.stats.map(([value, label]) => <div key={label}><div className="text-2xl font-semibold tracking-tight">{value}</div><div className="mt-1 text-sm text-muted-foreground">{label}</div></div>)}</div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .7, delay: .12 }} className="relative" id="product">
            <div className="absolute -inset-5 rounded-[2rem] bg-primary/10 blur-2xl" />
            <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-2xl shadow-primary/10">
              <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-5 py-4"><span className="size-2.5 rounded-full bg-rose-400" /><span className="size-2.5 rounded-full bg-amber-400" /><span className="size-2.5 rounded-full bg-emerald-400" /><div className="ml-3 flex-1 rounded-md bg-background px-3 py-1.5 text-xs text-muted-foreground">app.anuxlearning.com / overview</div></div>
              <div className="grid min-h-[360px] grid-cols-[92px_1fr] md:min-h-[430px] md:grid-cols-[150px_1fr]"><div className="border-r border-border bg-muted/30 p-4"><div className="mb-10 flex items-center gap-2"><div className="size-7 rounded-lg bg-primary" /><span className="hidden text-xs font-bold md:block">ANUX</span></div><div className="flex flex-col gap-4 text-muted-foreground"><div className="h-2 w-12 rounded bg-primary md:w-20" /><div className="h-2 w-9 rounded bg-border md:w-16" /><div className="h-2 w-11 rounded bg-border md:w-20" /><div className="h-2 w-8 rounded bg-border md:w-14" /></div></div><div className="p-5 md:p-8"><div className="flex items-start justify-between"><div><div className="text-xs font-medium text-muted-foreground">{mode === "teacher" ? "Monday, October 14" : "Your learning plan"}</div><div className="mt-2 text-xl font-semibold md:text-2xl">Good morning, Alex</div></div><div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary"><WandSparkles className="size-4" /></div></div><div className="mt-7 grid gap-3 sm:grid-cols-3">{[["12", mode === "teacher" ? "students active" : "day streak"], ["08", mode === "teacher" ? "submissions" : "tasks this week"], ["94%", mode === "teacher" ? "class progress" : "course progress"]].map(([v,l]) => <div key={l} className="rounded-xl border border-border bg-background p-3"><div className="text-xl font-semibold">{v}</div><div className="mt-1 text-[11px] text-muted-foreground">{l}</div></div>)}</div><div className="mt-5 rounded-xl border border-border bg-background p-4"><div className="mb-4 flex items-center justify-between"><span className="text-sm font-semibold">{mode === "teacher" ? "Class momentum" : "Today&apos;s focus"}</span><span className="text-xs text-primary">View details</span></div><div className="flex h-24 items-end gap-2">{[30, 48, 38, 64, 55, 78, 88, 72, 94, 86, 100, 92].map((height, i) => <div key={i} className={`flex-1 rounded-t-sm ${i > 7 ? "bg-primary" : "bg-primary/20"}`} style={{ height: `${height}%` }} />)}</div></div></div></div>
            </div>
            <div className="absolute -bottom-5 -left-5 hidden items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-xl sm:flex"><div className="flex size-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600"><Check className="size-4" /></div><div><div className="text-sm font-semibold">Progress unlocked</div><div className="text-xs text-muted-foreground">You&apos;re on a roll</div></div></div>
            <div className="absolute -right-4 top-20 hidden items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 shadow-xl md:flex"><Brain className="size-4 text-primary" /><span className="text-xs font-semibold">AI insight ready</span></div>
          </motion.div>
        </div>
        <div className="mt-20 flex flex-wrap items-center justify-between gap-6 border-y border-border py-7 text-sm text-muted-foreground"><span className="font-medium">Built for the people who make learning happen</span><div className="flex flex-wrap gap-x-8 gap-y-3 font-semibold tracking-tight text-foreground/70"><span>Northstar Academy</span><span>Open Door Schools</span><span>Campus Lab</span><span>Learnwell</span></div></div>
      </div>
    </section>
  )
}
