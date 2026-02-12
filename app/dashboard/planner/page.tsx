"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Calendar, Plus, Trash2, Check, X } from "lucide-react"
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

export default function PlannerPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({ title: "", description: "", due_date: "", priority: "medium" })
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from("tasks")
      .select("*")
      .eq("user_id", user.id)
      .order("due_date", { ascending: true, nullsFirst: false })

    setTasks(data || [])
    setIsLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from("tasks").insert({
      user_id: user.id,
      title: formData.title,
      description: formData.description || null,
      due_date: formData.due_date || null,
      priority: formData.priority,
    })

    setShowModal(false)
    setFormData({ title: "", description: "", due_date: "", priority: "medium" })
    setIsSaving(false)
    fetchTasks()
  }

  const toggleStatus = async (id: string, currentStatus: string) => {
    const supabase = createClient()
    const newStatus = currentStatus === "completed" ? "pending" : "completed"
    await supabase.from("tasks").update({ status: newStatus }).eq("id", id)
    fetchTasks()
  }

  const handleDelete = async (id: string) => {
    const supabase = createClient()
    await supabase.from("tasks").delete().eq("id", id)
    fetchTasks()
  }

  const priorityColors = { high: "bg-red-500", medium: "bg-yellow-500", low: "bg-green-500" }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin border-4 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black">Study Planner</h2>
          <p className="text-muted-foreground">Organize your study schedule and track progress</p>
        </div>
        <Button
          onClick={() => setShowModal(true)}
          className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Task
        </Button>
      </div>

      {tasks.length === 0 ? (
        <div className="border-4 border-foreground bg-background p-12 shadow-[6px_6px_0px_0px_#0a0a0a]">
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 flex h-20 w-20 items-center justify-center border-4 border-foreground bg-secondary">
              <Calendar className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="mb-2 text-xl font-bold">No study tasks yet</h3>
            <p className="mb-6 max-w-sm text-muted-foreground">Start planning your study sessions to stay organized.</p>
            <Button
              onClick={() => setShowModal(true)}
              className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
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
                    <h3 className={`font-bold ${task.status === "completed" ? "line-through" : ""}`}>{task.title}</h3>
                    <div
                      className={`h-3 w-3 rounded-full ${priorityColors[task.priority as keyof typeof priorityColors]}`}
                    />
                  </div>
                  {task.description && <p className="text-sm text-muted-foreground line-clamp-1">{task.description}</p>}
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

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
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
