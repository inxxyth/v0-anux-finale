"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { TrendingUp, Clock, Target, Brain, FileText, CheckCircle, Flame, Trophy, Star } from "lucide-react"
import { calculateLevel, xpProgress } from "@/lib/gamification"

type UserStats = {
  total_xp: number
  level: number
  current_streak: number
  longest_streak: number
  quizzes_completed: number
  tasks_completed: number
  notes_created: number
  study_minutes: number
}

type Activity = {
  id: string
  activity_type: string
  xp_earned: number
  created_at: string
}

type Achievement = {
  id: string
  name: string
  description: string
  icon: string
  xp_reward: number
  earned_at?: string
}

export default function AnalyticsPage() {
  const [stats, setStats] = useState<UserStats | null>(null)
  const [activities, setActivities] = useState<Activity[]>([])
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [earnedAchievements, setEarnedAchievements] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const [statsResult, activitiesResult, achievementsResult, earnedResult] = await Promise.all([
      supabase.from("user_stats").select("*").eq("user_id", user.id).maybeSingle(),
      supabase
        .from("activity_log")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(20),
      supabase.from("achievements").select("*"),
      supabase.from("user_achievements").select("achievement_id").eq("user_id", user.id),
    ])

    // Initialize stats if not exists
    if (!statsResult.data) {
      await supabase.from("user_stats").insert({ user_id: user.id })
      setStats({
        total_xp: 0,
        level: 1,
        current_streak: 0,
        longest_streak: 0,
        quizzes_completed: 0,
        tasks_completed: 0,
        notes_created: 0,
        study_minutes: 0,
      })
    } else {
      setStats(statsResult.data)
    }

    setActivities(activitiesResult.data || [])
    setAchievements(achievementsResult.data || [])
    setEarnedAchievements(earnedResult.data?.map((e) => e.achievement_id) || [])
    setIsLoading(false)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin border-4 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  const level = stats ? calculateLevel(stats.total_xp) : 1
  const progress = stats ? xpProgress(stats.total_xp) : { current: 0, needed: 100, percentage: 0 }

  const statCards = [
    { label: "Total XP", value: stats?.total_xp || 0, icon: Star, color: "bg-yellow-500" },
    { label: "Current Streak", value: `${stats?.current_streak || 0} days`, icon: Flame, color: "bg-orange-500" },
    { label: "Quizzes Done", value: stats?.quizzes_completed || 0, icon: Brain, color: "bg-purple-500" },
    { label: "Tasks Done", value: stats?.tasks_completed || 0, icon: CheckCircle, color: "bg-green-500" },
    { label: "Notes Created", value: stats?.notes_created || 0, icon: FileText, color: "bg-blue-500" },
    { label: "Study Time", value: `${stats?.study_minutes || 0} min`, icon: Clock, color: "bg-pink-500" },
  ]

  const iconMap: Record<string, React.ElementType> = {
    trophy: Trophy,
    "file-text": FileText,
    brain: Brain,
    flame: Flame,
    zap: TrendingUp,
    target: Target,
    "book-open": FileText,
    award: Trophy,
    star: Star,
    crown: Trophy,
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black">Analytics</h2>
        <p className="text-muted-foreground">Track your learning progress and achievements</p>
      </div>

      {/* Level progress */}
      <div className="border-4 border-foreground bg-background p-6 shadow-[6px_6px_0px_0px_#0a0a0a]">
        <div className="flex items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center border-4 border-foreground bg-primary shadow-[4px_4px_0px_0px_#0a0a0a]">
            <span className="text-3xl font-black text-white">{level}</span>
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold">Level {level}</h3>
            <p className="text-sm text-muted-foreground mb-2">
              {progress.current} / {progress.needed} XP to next level
            </p>
            <div className="h-4 border-4 border-foreground bg-secondary">
              <div className="h-full bg-primary transition-all" style={{ width: `${progress.percentage}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((stat) => (
          <div
            key={stat.label}
            className="border-4 border-foreground bg-background p-4 shadow-[4px_4px_0px_0px_#0a0a0a]"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="text-3xl font-black">{stat.value}</p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center border-4 border-foreground ${stat.color}`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Achievements */}
      <div className="border-4 border-foreground bg-background p-6 shadow-[6px_6px_0px_0px_#0a0a0a]">
        <h3 className="text-xl font-bold mb-4">Achievements</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((achievement) => {
            const isEarned = earnedAchievements.includes(achievement.id)
            const Icon = iconMap[achievement.icon] || Trophy
            return (
              <div
                key={achievement.id}
                className={`border-4 border-foreground p-4 ${isEarned ? "bg-primary/10" : "bg-secondary opacity-60"}`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center border-4 border-foreground ${isEarned ? "bg-primary" : "bg-muted"}`}
                  >
                    <Icon className={`h-5 w-5 ${isEarned ? "text-white" : "text-muted-foreground"}`} />
                  </div>
                  <div>
                    <p className="font-bold">{achievement.name}</p>
                    <p className="text-xs text-muted-foreground">{achievement.description}</p>
                    <p className="text-xs font-bold text-primary mt-1">+{achievement.xp_reward} XP</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Recent activity */}
      {activities.length > 0 && (
        <div className="border-4 border-foreground bg-background p-6 shadow-[6px_6px_0px_0px_#0a0a0a]">
          <h3 className="text-xl font-bold mb-4">Recent Activity</h3>
          <div className="space-y-2">
            {activities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center justify-between p-3 border-4 border-foreground bg-secondary"
              >
                <span className="capitalize">{activity.activity_type.replace("_", " ")}</span>
                <span className="text-sm font-bold text-primary">+{activity.xp_earned} XP</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
