'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { formatDistanceToNow, isPast, isTomorrow } from 'date-fns'
import {
  AlertCircle,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Brain,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileText,
  Flame,
  Play,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { ClassRecommendations } from '@/components/ai/class-recommendations'
import { ProgressTracker } from '@/components/ai/progress-tracker'
import {
  useActivityLog,
  useClasses,
  useProfile,
  useStudentDashboardStats,
  useTeacherDashboardStats,
  useUpcomingAssignments,
  useUserStreak,
} from '@/lib/hooks/use-data'
import { useSyncDashboardStats } from '@/lib/hooks/use-dashboard-data'
import { useRealtimeDashboard } from '@/lib/hooks/use-realtime'

const activityIcons = {
  assignment_completed: CheckCircle2,
  grade_received: TrendingUp,
  class_joined: BookOpen,
  study_session: Clock3,
  ai_chat: Brain,
  note_created: FileText,
}

export default function Dashboard() {
  const [greeting, setGreeting] = useState('Welcome back')
  useRealtimeDashboard()

  const { data: profile, isLoading: profileLoading } = useProfile()
  const { data: classes, isLoading: classesLoading } = useClasses()
  const { data: syncStats } = useSyncDashboardStats()
  const { data: studentStats, isLoading: studentLoading } = useStudentDashboardStats()
  const { data: teacherStats, isLoading: teacherLoading } = useTeacherDashboardStats()
  const { data: activities, isLoading: activitiesLoading } = useActivityLog(5)
  const { data: assignments, isLoading: assignmentsLoading } = useUpcomingAssignments(5)
  const { data: streak } = useUserStreak()

  const isTeacher = profile?.user_role === 'teacher'
  const classCount = classes?.length ?? 0
  const loading = profileLoading || classesLoading || (isTeacher ? teacherLoading : studentLoading)
  const firstName = profile?.full_name?.split(' ')[0] || 'there'
  const weeklyProgress = streak?.weekly_goal_percentage || 0
  const currentStreak = streak?.current_streak || 0

  useEffect(() => {
    const hour = new Date().getHours()
    setGreeting(hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening')
  }, [])

  if (loading) {
    return <div className="flex min-h-[70vh] items-center justify-center"><div className="flex items-center gap-3 text-sm text-muted-foreground"><span className="size-5 animate-spin rounded-full border-2 border-primary border-t-transparent" /> Loading your workspace...</div></div>
  }

  const stats = isTeacher
    ? [
        { label: 'Active classes', value: classCount, detail: 'Courses this term', icon: BookOpen, tone: 'blue' },
        { label: 'Students', value: syncStats?.total_students || 0, detail: 'Across your classes', icon: Users, tone: 'violet' },
        { label: 'To review', value: teacherStats?.pending_assignments || 0, detail: 'Submissions waiting', icon: FileText, tone: 'amber' },
        { label: 'Average score', value: teacherStats?.average_score ? `${teacherStats.average_score.toFixed(1)}%` : '—', detail: 'Class performance', icon: TrendingUp, tone: 'emerald' },
      ]
    : [
        { label: 'Active classes', value: classCount, detail: 'Courses you joined', icon: BookOpen, tone: 'blue' },
        { label: 'Due soon', value: studentStats?.pending_assignments || 0, detail: 'Assignments pending', icon: AlertCircle, tone: 'amber' },
        { label: 'Study streak', value: currentStreak, detail: 'Days in a row', icon: Flame, tone: 'violet' },
        { label: 'Average score', value: studentStats?.average_score ? `${studentStats.average_score.toFixed(1)}%` : '—', detail: 'Keep building momentum', icon: TrendingUp, tone: 'emerald' },
      ]

  const actions = isTeacher
    ? [
        { title: 'Create assignment', detail: 'Give your class a clear next step', href: '/dashboard/classes', icon: FileText },
        { title: 'Review submissions', detail: 'See what needs your attention', href: '/dashboard/grades', icon: CheckCircle2 },
        { title: 'Open analytics', detail: 'Understand learning progress', href: '/dashboard/analytics', icon: BarChart3 },
      ]
    : [
        { title: 'Ask the AI tutor', detail: 'Get unstuck with guided help', href: '/dashboard/tutor', icon: Brain },
        { title: 'Plan a study session', detail: 'Turn goals into a simple plan', href: '/dashboard/planner', icon: Calendar },
        { title: 'Review your classes', detail: 'Pick up where you left off', href: '/dashboard/classes', icon: BookOpen },
      ]

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-8 px-1 pb-10">
      <section className="relative overflow-hidden rounded-3xl border border-border bg-card px-6 py-7 shadow-sm md:px-9 md:py-9">
        <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary"><Sparkles className="size-3.5" /> {isTeacher ? 'Teaching workspace' : 'Learning workspace'}</div>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">{greeting}, {firstName}.</h1>
            <p className="mt-3 max-w-xl text-base leading-7 text-muted-foreground">{isTeacher ? 'Everything you need to guide your students, in one focused view.' : 'A clear view of your classes, progress, and the next best thing to work on.'}</p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-background/70 p-4">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Target className="size-5" /></div>
            <div><p className="text-2xl font-semibold tracking-tight">{isTeacher ? syncStats?.total_students || 0 : `${Math.round(weeklyProgress)}%`}</p><p className="text-xs font-medium text-muted-foreground">{isTeacher ? 'students supported' : 'weekly goal complete'}</p></div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => { const Icon = stat.icon; return <div key={stat.label} className="rounded-2xl border border-border bg-card p-5 shadow-sm"><div className="flex items-start justify-between"><div className={cn('flex size-10 items-center justify-center rounded-xl', stat.tone === 'blue' && 'bg-blue-500/10 text-blue-600', stat.tone === 'violet' && 'bg-violet-500/10 text-violet-600', stat.tone === 'amber' && 'bg-amber-500/10 text-amber-600', stat.tone === 'emerald' && 'bg-emerald-500/10 text-emerald-600')}><Icon className="size-5" /></div><ArrowUpRight className="size-4 text-muted-foreground" /></div><p className="mt-5 text-3xl font-semibold tracking-tight">{stat.value}</p><p className="mt-1 text-sm font-medium">{stat.label}</p><p className="mt-1 text-xs text-muted-foreground">{stat.detail}</p></div> })}
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.15fr_.85fr]">
        <section className="rounded-2xl border border-border bg-card p-6 shadow-sm"><div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Start here</p><h2 className="mt-1 text-xl font-semibold tracking-tight">Quick actions</h2></div><span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">{isTeacher ? 'Teaching tools' : 'Your shortcuts'}</span></div><div className="mt-6 grid gap-3 md:grid-cols-3">{actions.map((action) => { const Icon = action.icon; return <Link key={action.title} href={action.href} className="group rounded-xl border border-border bg-background p-4 transition-colors hover:border-primary/40 hover:bg-primary/[0.03]"><div className="flex items-center justify-between"><div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="size-4" /></div><ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1" /></div><h3 className="mt-5 text-sm font-semibold">{action.title}</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">{action.detail}</p></Link> })}</div></section>
        <section className="rounded-2xl border border-border bg-card p-6 shadow-sm"><div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Live feed</p><h2 className="mt-1 text-xl font-semibold tracking-tight">Recent activity</h2></div><Clock3 className="size-5 text-muted-foreground" /></div><div className="mt-5 flex flex-col gap-4">{activitiesLoading ? <p className="text-sm text-muted-foreground">Loading activity...</p> : activities?.length ? activities.map((activity) => { const Icon = activityIcons[activity.action_type as keyof typeof activityIcons] || Clock3; return <div key={activity.id} className="flex items-center gap-3"><div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"><Icon className="size-4" /></div><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{activity.title}</p><p className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}</p></div></div> }) : <p className="py-4 text-sm text-muted-foreground">Your learning activity will appear here.</p>}</div></section>
      </div>

      {!isTeacher && <div className="grid gap-6 xl:grid-cols-[1.15fr_.85fr]"><section className="rounded-2xl border border-border bg-card p-6 shadow-sm"><div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Next up</p><h2 className="mt-1 text-xl font-semibold tracking-tight">Upcoming deadlines</h2></div><Link href="/dashboard/classes" className="text-sm font-medium text-primary hover:underline">View all</Link></div><div className="mt-5 flex flex-col gap-3">{assignmentsLoading ? <p className="text-sm text-muted-foreground">Loading deadlines...</p> : assignments?.length ? assignments.slice(0, 4).map((assignment) => { const due = new Date(assignment.due_date); const urgent = isPast(due) || isTomorrow(due); return <Link key={assignment.id} href="/dashboard/classes" className="flex items-center gap-4 rounded-xl border border-border p-3 transition-colors hover:bg-muted/50"><div className={cn('flex size-10 shrink-0 items-center justify-center rounded-xl', urgent ? 'bg-amber-500/10 text-amber-600' : 'bg-primary/10 text-primary')}><Calendar className="size-4" /></div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{assignment.title}</p><p className="text-xs text-muted-foreground">{assignment.class?.name || 'Class'} · {isPast(due) ? 'Overdue' : isTomorrow(due) ? 'Due tomorrow' : formatDistanceToNow(due, { addSuffix: true })}</p></div><Play className="size-4 text-muted-foreground" /></Link> }) : <p className="py-4 text-sm text-muted-foreground">You&apos;re all caught up.</p>}</div></section><section className="rounded-2xl border border-border bg-card p-6 shadow-sm"><div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Momentum</p><h2 className="mt-1 text-xl font-semibold tracking-tight">This week</h2></div><Flame className="size-5 text-amber-500" /></div><div className="mt-6 flex items-end justify-between"><div><p className="text-4xl font-semibold tracking-tight">{Math.round(weeklyProgress)}%</p><p className="mt-1 text-sm text-muted-foreground">of your study goal</p></div><p className="text-sm font-semibold text-primary">{currentStreak} day streak</p></div><div className="mt-5 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${Math.min(weeklyProgress, 100)}%` }} /></div><p className="mt-4 text-xs leading-5 text-muted-foreground">Small, consistent sessions compound. Keep your next study block simple.</p></section></div>}

      {!isTeacher && <div className="grid gap-6 lg:grid-cols-2"><ClassRecommendations /><ProgressTracker /></div>}
    </div>
  )
}
