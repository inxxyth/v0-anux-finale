"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { FileText, Plus, Trash2, Edit2, X, Sparkles, Loader2, BookOpen } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

type Note = {
  id: string
  title: string
  content: string | null
  class_id: string | null
  created_at: string
  updated_at: string
}

type Class = {
  id: string
  name: string
  color: string
}

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([])
  const [classes, setClasses] = useState<Class[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingNote, setEditingNote] = useState<Note | null>(null)
  const [formData, setFormData] = useState({ title: "", content: "", class_id: "" })
  const [isSaving, setIsSaving] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [aiTopic, setAiTopic] = useState("")
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const [notesRes, classesRes] = await Promise.allSettled([
        supabase.from("notes").select("*").eq("user_id", user.id).order("updated_at", { ascending: false }),
        supabase.from("classes").select("id, name, color").eq("user_id", user.id),
      ])

      setNotes(notesRes.status === "fulfilled" ? (notesRes.value.data || []) : [])
      setClasses(classesRes.status === "fulfilled" ? (classesRes.value.data || []) : [])
    } catch (e) {
      console.error("Failed to fetch notes:", e)
    } finally {
      setIsLoading(false)
    }
  }

  const generateAINotes = async () => {
    if (!aiTopic.trim()) return
    setIsGenerating(true)
    setError(null)

    try {
      const response = await fetch("/api/generate-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: aiTopic }),
      })

      if (!response.ok) {
        // Fallback to demo content
        const demoContent = generateDemoNotes(aiTopic)
        setFormData({ ...formData, title: `Notes: ${aiTopic}`, content: demoContent })
      } else {
        const data = await response.json()
        setFormData({ ...formData, title: `Notes: ${aiTopic}`, content: data.content })
      }
      setAiTopic("")
    } catch {
      // Fallback to demo content
      const demoContent = generateDemoNotes(aiTopic)
      setFormData({ ...formData, title: `Notes: ${aiTopic}`, content: demoContent })
    } finally {
      setIsGenerating(false)
    }
  }

  const generateDemoNotes = (topic: string): string => {
    return `# ${topic}

## Overview
${topic} is an important concept to understand. Here are the key points:

## Key Concepts
1. **Definition**: Understanding the basic definition and scope
2. **History**: How this topic developed over time
3. **Applications**: Real-world uses and applications
4. **Best Practices**: Recommended approaches and methods

## Important Points
- Always start with the fundamentals
- Build upon your existing knowledge
- Practice regularly to reinforce learning
- Connect new concepts to what you already know

## Summary
Understanding ${topic} requires consistent study and practice. Review these notes regularly and expand them as you learn more.

---
*Generated notes - expand with your own research and insights*`
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setError(null)

    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      if (editingNote) {
        const { error: updateError } = await supabase
          .from("notes")
          .update({
            title: formData.title,
            content: formData.content,
            class_id: formData.class_id || null,
            updated_at: new Date().toISOString(),
          })
          .eq("id", editingNote.id)
        if (updateError) throw updateError
      } else {
        const { error: insertError } = await supabase.from("notes").insert({
          user_id: user.id,
          title: formData.title,
          content: formData.content,
          class_id: formData.class_id || null,
        })
        if (insertError) throw insertError
      }

      setShowModal(false)
      setEditingNote(null)
      setFormData({ title: "", content: "", class_id: "" })
      fetchData()
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to save note")
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const supabase = createClient()
      await supabase.from("notes").delete().eq("id", id)
      fetchData()
    } catch (e) {
      console.error("Delete failed:", e)
    }
  }

  const openEditModal = (note: Note) => {
    setEditingNote(note)
    setFormData({ title: note.title, content: note.content || "", class_id: note.class_id || "" })
    setShowModal(true)
    setError(null)
  }

  const openCreateModal = () => {
    setEditingNote(null)
    setFormData({ title: "", content: "", class_id: "" })
    setShowModal(true)
    setError(null)
  }

  const getClassColor = (classId: string | null) => {
    if (!classId) return null
    return classes.find((c) => c.id === classId)?.color
  }

  const getClassName = (classId: string | null) => {
    if (!classId) return null
    return classes.find((c) => c.id === classId)?.name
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
          <h2 className="text-2xl font-black">AI Notes</h2>
          <p className="text-muted-foreground">Create notes manually or generate with AI</p>
        </div>
        <Button
          onClick={openCreateModal}
          className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
        >
          <Plus className="mr-2 h-4 w-4" />
          New Note
        </Button>
      </div>

      {notes.length === 0 ? (
        <div className="border-4 border-foreground bg-background p-12 shadow-[6px_6px_0px_0px_#0a0a0a]">
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 flex h-20 w-20 items-center justify-center border-4 border-foreground bg-secondary">
              <FileText className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="mb-2 text-xl font-bold">No notes yet</h3>
            <p className="mb-6 max-w-sm text-muted-foreground">
              Start creating notes manually or use AI to generate study notes.
            </p>
            <Button
              onClick={openCreateModal}
              className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
            >
              <Plus className="mr-2 h-4 w-4" />
              Create your first note
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => (
            <div
              key={note.id}
              className="border-4 border-foreground bg-background p-4 shadow-[4px_4px_0px_0px_#0a0a0a] cursor-pointer hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
              onClick={() => openEditModal(note)}
            >
              <div className="flex items-start justify-between mb-2">
                <div
                  className="flex h-10 w-10 items-center justify-center border-4 border-foreground"
                  style={{ backgroundColor: getClassColor(note.class_id) || "#6366f1" }}
                >
                  <FileText className="h-5 w-5 text-white" />
                </div>
                <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                  <button onClick={() => openEditModal(note)} className="p-2 hover:bg-secondary border-2 border-foreground">
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button onClick={() => handleDelete(note.id)} className="p-2 hover:bg-destructive/10 border-2 border-foreground">
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </button>
                </div>
              </div>
              <h3 className="font-bold">{note.title}</h3>
              {getClassName(note.class_id) && (
                <div className="flex items-center gap-1 mt-1">
                  <BookOpen className="h-3 w-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">{getClassName(note.class_id)}</span>
                </div>
              )}
              {note.content && <p className="text-sm text-muted-foreground mt-1 line-clamp-3">{note.content}</p>}
              <p className="text-xs text-muted-foreground mt-2">{new Date(note.updated_at).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto border-4 border-foreground bg-background p-6 shadow-[8px_8px_0px_0px_#0a0a0a]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">{editingNote ? "Edit Note" : "New Note"}</h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-secondary border-2 border-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>

            {!editingNote && (
              <div className="mb-6 p-4 border-4 border-foreground bg-secondary/50">
                <Label className="font-bold flex items-center gap-2 mb-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Generate with AI
                </Label>
                <div className="flex gap-2">
                  <Input
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                    placeholder="Enter a topic (e.g., Photosynthesis, World War II)"
                    className="h-10 border-2 border-foreground"
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), generateAINotes())}
                  />
                  <Button
                    type="button"
                    onClick={generateAINotes}
                    disabled={isGenerating || !aiTopic.trim()}
                    className="border-2 border-foreground whitespace-nowrap"
                  >
                    {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : "Generate"}
                  </Button>
                </div>
              </div>
            )}

            {error && (
              <div className="mb-4 p-3 border-4 border-destructive bg-destructive/10 text-destructive font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label className="font-bold">Title *</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  className="h-12 border-4 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a]"
                  placeholder="Note title"
                />
              </div>

              {classes.length > 0 && (
                <div className="space-y-2">
                  <Label className="font-bold">Link to Class (optional)</Label>
                  <select
                    value={formData.class_id}
                    onChange={(e) => setFormData({ ...formData, class_id: e.target.value })}
                    className="w-full h-12 px-3 border-4 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a] bg-background"
                  >
                    <option value="">No class</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-2">
                <Label className="font-bold">Content</Label>
                <Textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  rows={12}
                  className="border-4 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a] font-mono text-sm"
                  placeholder="Write your notes here... (Markdown supported)"
                />
              </div>

              <Button
                type="submit"
                disabled={isSaving}
                className="w-full h-12 border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
              >
                {isSaving ? "Saving..." : editingNote ? "Update Note" : "Create Note"}
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
