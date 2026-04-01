"use client"

import type React from "react"
import { useState, useEffect, useMemo } from "react"
import { createClient } from "@/lib/supabase/client"
import { Calendar, Plus, Trash2, Check, X, ChevronLeft, ChevronRight, Sparkles, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

type Task = {
  id: string
  title: string
  description: string | null
  due_date: string | null
  priority: string
  status: string
  created_at: string
}

const PRIORITY_COLORS = {
  high: "bg-red-500",
  medium: "bg-yellow-500",
  low: "bg-green-500",
}

export default function PlannerPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({ title: "", description: "", due_date: "", priority: "medium" })
  const [isSaving, setIsSaving] = useState(false)
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list")
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [isGenerating, setIsGenerating] = useState(false)
  const [aiExamDate, setAiExamDate] = useState("")
  const [aiSubject, setAiSubject] = useState("")
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .eq("user_id", user.id)
        .order("due_date", { ascending: true, nullsFirst: false })

      if (error) throw error
      setTasks(data || [])
    } catch (e) {
      console.error("Failed to fetch tasks:", e)
    } finally {
      setIsLoading(false)
    }
  }

  const generateStudyPlan = async () => {
    if (!aiExamDate || !aiSubject.trim()) return
    setIsGenerating(true)
    setError(null)

    try {
      const examDate = new Date(aiExamDate)
      const today = new Date()
      const daysUntilExam = Math.ceil((examDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

      if (daysUntilExam < 1) {
        setError("Please select a future date")
        setIsGenerating(false)
        return
      }

      // Generate a study plan
      const studyTasks = generateDemoStudyPlan(aiSubject, examDate, daysUntilExam)

      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        // Try to insert into database
        const { error: insertError } = await supabase.from("tasks").insert(
          studyTasks.map((t) => ({
            user_id: user.id,
            title: t.title,
            description: t.description,
            due_date: t.due_date,
            priority: t.priority,
            status: "pending",
          }))
        )

        if (insertError) {
          // Add to local state anyway
          const localTasks = studyTasks.map((t, i) => ({
            ...t,
            id: `temp-${Date.now()}-${i}`,
            status: "pending",
            created_at: new Date().toISOString(),
          }))
          setTasks([...tasks, ...localTasks])
        } else {
          fetchTasks()
        }
      }

      setAiExamDate("")
      setAiSubject("")
    } catch (e) {
      setError("Failed to generate study plan")
      console.error(e)
    } finally {
      setIsGenerating(false)
    }
  }

  const generateDemoStudyPlan = (subject: string, examDate: Date, daysUntilExam: number) => {
    const phases = [
      { name: "Review fundamentals", portion: 0.2, priority: "medium" },
      { name: "Deep dive into core concepts", portion: 0.3, priority: "high" },
      { name: "Practice problems", portion: 0.25, priority: "high" },
      { name: "Review weak areas", portion: 0.15, priority: "medium" },
      { name: "Final review", portion: 0.1, priority: "low" },
    ]

    const tasks: Omit<Task, "id" | "status" | "created_at">[] = []
    let currentDay = 0

    phases.forEach((phase) => {
      const phaseDays = Math.max(1, Math.floor(daysUntilExam * phase.portion))
      const dueDate = new Date()
      dueDate.setDate(dueDate.getDate() + currentDay + phaseDays)

      tasks.push({
        title: `${subject}: ${phase.name}`,
        description: `Study phase for ${subject} exam preparation. Focus on ${phase.name.toLowerCase()}.`,
        due_date: dueDate.toISOString().split("T")[0],
        priority: phase.priority,
      })

      currentDay += phaseDays
    })

    // Add exam day reminder
    tasks.push({
      title: `${subject} EXAM DAY`,
      description: `Final exam for ${subject}. Good luck!`,
      due_date: examDate.toISOString().split("T")[0],
      priority: "high",
    })

    return tasks
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setError(null)

    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { error: insertError } = await supabase.from("tasks").insert({
        user_id: user.id,
        title: formData.title,
        description: formData.description || null,
        due_date: formData.due_date || null,
        priority: formData.priority,
      })

      if (insertError) throw insertError

      setShowModal(false)
      setFormData({ title: "", description: "", due_date: "", priority: "medium" })
      fetchTasks()
    } catch (e) {
      setError("Failed to create task")
      console.error(e)
    } finally {
      setIsSaving(false)
    }
  }

  const toggleStatus = async (id: string, currentStatus: string) => {
    try {
      const supabase = createClient()
      const newStatus = currentStatus === "completed" ? "pending" : "completed"
      const { error } = await supabase.from("tasks").update({ status: newStatus }).eq("id", id)
      if (error) throw error
      fetchTasks()
    } catch (e) {
      console.error("Failed to update task:", e)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const supabase = createClient()
      const { error } = await supabase.from("tasks").delete().eq("id", id)
      if (error) throw error
      fetchTasks()
    } catch (e) {
      console.error("Failed to delete task:", e)
    }
  }

  // Calendar helpers
  const daysInMonth = useMemo(() => {
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const days: (Date | null)[] = []

    // Add padding for days before the first day of month
    for (let i = 0; i < firstDay.getDay(); i++) {
      days.push(null)
    }

    // Add all days in the month
    for (let d = 1; d <= lastDay.getDate(); d++) {
      days.push(new Date(year, month, d))
    }

    return days
  }, [currentMonth])

  const getTasksForDate = (date: Date) => {
    const dateStr = date.toISOString().split("T")[0]
    return tasks.filter((t) => t.due_date?.split("T")[0] === dateStr)
  }

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))
  }

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin border-4 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-black">AI Study Planner</h2>
          <p className="text-muted-foreground">Plan your study schedule with AI assistance</p>
        </div>
        <div className="flex gap-2">
          <div className="flex border-4 border-foreground">
            <button
              onClick={() => setViewMode("list")}
              className={`px-4 py-2 font-bold ${viewMode === "list" ? "bg-primary text-white" : "bg-secondary"}`}
            >
              List
            </button>
            <button
              onClick={() => setViewMode("calendar")}
              className={`px-4 py-2 font-bold ${viewMode === "calendar" ? "bg-primary text-white" : "bg-secondary"}`}
            >
              Calendar
            </button>
          </div>
          <Button
            onClick={() => setShowModal(true)}
            className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Task
          </Button>
        </div>
      </div>

      {/* AI Study Plan Generator */}
      <div className="border-4 border-foreground bg-secondary/30 p-4 shadow-[4px_4px_0px_0px_#0a0a0a]">
        <Label className="font-bold flex items-center gap-2 mb-3">
          <Sparkles className="h-4 w-4 text-primary" />
          Generate AI Study Plan
        </Label>
        <div className="flex flex-wrap gap-3">
          <Input
            value={aiSubject}
            onChange={(e) => setAiSubject(e.target.value)}
            placeholder="Subject (e.g., Biology)"
            className="h-10 border-2 border-foreground flex-1 min-w-[150px]"
          />
          <Input
            type="date"
            value={aiExamDate}
            onChange={(e) => setAiExamDate(e.target.value)}
            className="h-10 border-2 border-foreground w-[160px]"
          />
          <Button
            onClick={generateStudyPlan}
            disabled={isGenerating || !aiSubject.trim() || !aiExamDate}
            className="border-2 border-foreground whitespace-nowrap"
          >
            {isGenerating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />}
            Generate Plan
          </Button>
        </div>
        {error && <p className="text-destructive text-sm mt-2">{error}</p>}
      </div>

      {viewMode === "calendar" ? (
        /* Calendar View */
        <div className="border-4 border-foreground bg-background p-4 shadow-[6px_6px_0px_0px_#0a0a0a]">
          <div className="flex items-center justify-between mb-4">
            <button onClick={prevMonth} className="p-2 border-2 border-foreground hover:bg-secondary">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <h3 className="text-xl font-bold">
              {currentMonth.toLocaleString("default", { month: "long", year: "numeric" })}
            </h3>
            <button onClick={nextMonth} className="p-2 border-2 border-foreground hover:bg-secondary">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div key={day} className="p-2 text-center font-bold text-sm border-2 border-foreground bg-secondary">
                {day}
              </div>
            ))}
            {daysInMonth.map((date, index) => {
              if (!date) {
                return <div key={`empty-${index}`} className="p-2 min-h-[80px] border border-foreground/20" />
              }

              const dayTasks = getTasksForDate(date)
              const isToday = date.toDateString() === new Date().toDateString()

              return (
                <div
                  key={date.toISOString()}
                  className={`p-2 min-h-[80px] border-2 ${isToday ? "border-primary bg-primary/5" : "border-foreground/30"}`}
                >
                  <span className={`text-sm font-bold ${isToday ? "text-primary" : ""}`}>{date.getDate()}</span>
                  <div className="mt-1 space-y-1">
                    {dayTasks.slice(0, 2).map((task) => (
                      <div
                        key={task.id}
                        className={`text-xs p-1 truncate border-l-4 ${task.status === "completed" ? "opacity-50 line-through" : ""}`}
                        style={{ borderColor: PRIORITY_COLORS[task.priority as keyof typeof PRIORITY_COLORS]?.replace("bg-", "") || "#000" }}
                      >
                        {task.title}
                      </div>
                    ))}
                    {dayTasks.length > 2 && (
                      <div className="text-xs text-muted-foreground">+{dayTasks.length - 2} more</div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        /* List View */
        <>
          {tasks.length === 0 ? (
            <div className="border-4 border-foreground bg-background p-12 shadow-[6px_6px_0px_0px_#0a0a0a]">
              <div className="flex flex-col items-center text-center">
                <div className="mb-4 flex h-20 w-20 items-center justify-center border-4 border-foreground bg-secondary">
                  <Calendar className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="mb-2 text-xl font-bold">No study tasks yet</h3>
                <p className="mb-6 max-w-sm text-muted-foreground">
                  Start planning your study sessions or use AI to generate a study plan.
                </p>
                <Button
                  onClick={() => setShowModal(true)}
                  className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a]"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Create your first task
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className={`border-4 border-foreground bg-background p-4 shadow-[4px_4px_0px_0px_#0a0a0a] ${task.status === "completed" ? "opacity-60" : ""}`}
                >
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => toggleStatus(task.id, task.status)}
                      className={`flex h-8 w-8 shrink-0 items-center justify-center border-4 border-foreground ${task.status === "completed" ? "bg-green-500" : "bg-background"}`}
                    >
                      {task.status === "completed" && <Check className="h-4 w-4 text-white" />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className={`font-bold ${task.status === "completed" ? "line-through" : ""}`}>
                          {task.title}
                        </h3>
                        <div
                          className={`h-3 w-3 rounded-full ${PRIORITY_COLORS[task.priority as keyof typeof PRIORITY_COLORS]}`}
                        />
                      </div>
                      {task.description && (
                        <p className="text-sm text-muted-foreground line-clamp-1">{task.description}</p>
                      )}
                      {task.due_date && (
                        <p className="text-xs text-primary font-medium mt-1">
                          Due: {new Date(task.due_date).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => handleDelete(task.id)}
                      className="p-2 hover:bg-destructive/10 border-2 border-foreground"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Add Task Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md border-4 border-foreground bg-background p-6 shadow-[8px_8px_0px_0px_#0a0a0a]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Add Task</h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-secondary border-2 border-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label className="font-bold">Title *</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  className="h-12 border-4 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a]"
                  placeholder="Study for exam"
                />
              </div>
              <div className="space-y-2">
                <Label className="font-bold">Description</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="border-4 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a]"
                  placeholder="Optional details..."
                />
              </div>
              <div className="space-y-2">
                <Label className="font-bold">Due Date</Label>
                <Input
                  type="date"
                  value={formData.due_date}
                  onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                  className="h-12 border-4 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a]"
                />
              </div>
              <div className="space-y-2">
                <Label className="font-bold">Priority</Label>
                <div className="flex gap-2">
                  {["low", "medium", "high"].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setFormData({ ...formData, priority: p })}
                      className={`px-4 py-2 border-4 font-bold capitalize ${formData.priority === p ? "border-foreground bg-primary text-white" : "border-foreground/50 bg-secondary"}`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
              <Button
                type="submit"
                disabled={isSaving}
                className="w-full h-12 border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
              >
                {isSaving ? "Saving..." : "Add Task"}
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
