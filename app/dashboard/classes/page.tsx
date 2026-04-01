"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Plus, Users, FileText, ClipboardList, MoreVertical, Trash2, Edit2, X, FolderOpen } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

type Class = {
  id: string
  name: string
  description: string | null
  subject: string | null
  color: string
  created_at: string
}

export default function ClassesPage() {
  const router = useRouter()
  const [classes, setClasses] = useState<Class[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingClass, setEditingClass] = useState<Class | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    subject: "",
    color: "#3b82f6",
  })
  const [isSaving, setIsSaving] = useState(false)

  const colors = ["#3b82f6", "#ef4444", "#22c55e", "#f59e0b", "#8b5cf6", "#ec4899", "#14b8a6", "#f97316"]

  useEffect(() => {
    fetchClasses()
  }, [])

  const fetchClasses = async () => {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from("classes")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })

    setClasses(data || [])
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

    if (editingClass) {
      await supabase
        .from("classes")
        .update({
          name: formData.name,
          description: formData.description,
          subject: formData.subject,
          color: formData.color,
        })
        .eq("id", editingClass.id)
    } else {
      const { data: newClass } = await supabase
        .from("classes")
        .insert({
          user_id: user.id,
          name: formData.name,
          description: formData.description,
          subject: formData.subject,
          color: formData.color,
        })
        .select()
        .single()

      if (newClass) {
        await supabase.from("class_members").insert({
          class_id: newClass.id,
          user_id: user.id,
          role: "educator",
        })
      }
    }

    setShowModal(false)
    setEditingClass(null)
    setFormData({ name: "", description: "", subject: "", color: "#3b82f6" })
    setIsSaving(false)
    fetchClasses()
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this class?")) return
    const supabase = createClient()
    await supabase.from("classes").delete().eq("id", id)
    fetchClasses()
  }

  const openEditModal = (cls: Class) => {
    setEditingClass(cls)
    setFormData({
      name: cls.name,
      description: cls.description || "",
      subject: cls.subject || "",
      color: cls.color,
    })
    setShowModal(true)
  }

  const openCreateModal = () => {
    setEditingClass(null)
    setFormData({ name: "", description: "", subject: "", color: "#3b82f6" })
    setShowModal(true)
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black">My Classes</h1>
          <p className="text-muted-foreground">Create and manage your classes like Google Classroom</p>
        </div>
        <Button
          onClick={openCreateModal}
          className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
        >
          <Plus className="mr-2 h-4 w-4" />
          Create Class
        </Button>
      </div>

      {classes.length === 0 ? (
        <div className="border-4 border-foreground bg-background p-12 shadow-[6px_6px_0px_0px_#0a0a0a]">
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 flex h-24 w-24 items-center justify-center border-4 border-foreground bg-primary/10">
              <FolderOpen className="h-12 w-12 text-primary" />
            </div>
            <h3 className="mb-2 text-2xl font-black">No classes yet</h3>
            <p className="mb-6 max-w-md text-muted-foreground">
              Create your first class to start organizing your learning materials, assignments, and collaborate with
              students.
            </p>
            <Button
              onClick={openCreateModal}
              size="lg"
              className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
            >
              <Plus className="mr-2 h-5 w-5" />
              Create your first class
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {classes.map((cls) => (
            <div
              key={cls.id}
              className="group border-4 border-foreground bg-background shadow-[4px_4px_0px_0px_#0a0a0a] hover:shadow-[6px_6px_0px_0px_#0a0a0a] transition-all cursor-pointer"
              onClick={() => router.push(`/dashboard/classes/${cls.id}`)}
            >
              <div
                className="h-24 border-b-4 border-foreground p-4 flex items-end"
                style={{ backgroundColor: cls.color }}
              >
                <div className="flex items-center justify-between w-full">
                  <h3 className="text-xl font-black text-white truncate">{cls.name}</h3>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      onClick={(e) => e.stopPropagation()}
                      className="p-1 bg-white/20 hover:bg-white/30 rounded"
                    >
                      <MoreVertical className="h-5 w-5 text-white" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="border-4 border-foreground">
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation()
                          openEditModal(cls)
                        }}
                      >
                        <Edit2 className="mr-2 h-4 w-4" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDelete(cls.id)
                        }}
                        className="text-destructive"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <div className="p-4">
                {cls.subject && <p className="text-sm font-bold text-primary mb-1">{cls.subject}</p>}
                {cls.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{cls.description}</p>
                )}
                <div className="flex gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <FileText className="h-4 w-4" />
                    Materials
                  </span>
                  <span className="flex items-center gap-1">
                    <ClipboardList className="h-4 w-4" />
                    Assignments
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    Members
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg border-4 border-foreground bg-background shadow-[8px_8px_0px_0px_#0a0a0a]">
            <div className="flex items-center justify-between border-b-4 border-foreground p-4">
              <h3 className="text-xl font-black">{editingClass ? "Edit Class" : "Create New Class"}</h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-secondary border-2 border-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-2">
                <Label className="font-bold">Class Name *</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="h-12 border-4 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a]"
                  placeholder="e.g., Mathematics 101"
                />
              </div>
              <div className="space-y-2">
                <Label className="font-bold">Subject</Label>
                <Input
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="h-12 border-4 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a]"
                  placeholder="e.g., Mathematics, Science, History"
                />
              </div>
              <div className="space-y-2">
                <Label className="font-bold">Description</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="border-4 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a] min-h-[100px]"
                  placeholder="Describe what this class covers..."
                />
              </div>
              <div className="space-y-2">
                <Label className="font-bold">Theme Color</Label>
                <div className="flex gap-2 flex-wrap">
                  {colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setFormData({ ...formData, color: c })}
                      className={`h-10 w-10 border-4 transition-all ${
                        formData.color === c
                          ? "border-foreground scale-110 shadow-[2px_2px_0px_0px_#0a0a0a]"
                          : "border-transparent hover:border-foreground/50"
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowModal(false)}
                  className="flex-1 h-12 border-4 border-foreground font-bold"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 h-12 border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
                >
                  {isSaving ? "Saving..." : editingClass ? "Update Class" : "Create Class"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
