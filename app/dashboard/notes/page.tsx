"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { FileText, Plus, Trash2, Edit2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

type Note = {
  id: string
  title: string
  content: string | null
  created_at: string
  updated_at: string
}

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingNote, setEditingNote] = useState<Note | null>(null)
  const [formData, setFormData] = useState({ title: "", content: "" })
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    fetchNotes()
  }, [])

  const fetchNotes = async () => {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from("notes")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })

    setNotes(data || [])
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

    if (editingNote) {
      await supabase
        .from("notes")
        .update({ title: formData.title, content: formData.content, updated_at: new Date().toISOString() })
        .eq("id", editingNote.id)
    } else {
      await supabase.from("notes").insert({ user_id: user.id, title: formData.title, content: formData.content })
    }

    setShowModal(false)
    setEditingNote(null)
    setFormData({ title: "", content: "" })
    setIsSaving(false)
    fetchNotes()
  }

  const handleDelete = async (id: string) => {
    const supabase = createClient()
    await supabase.from("notes").delete().eq("id", id)
    fetchNotes()
  }

  const openEditModal = (note: Note) => {
    setEditingNote(note)
    setFormData({ title: note.title, content: note.content || "" })
    setShowModal(true)
  }

  const openCreateModal = () => {
    setEditingNote(null)
    setFormData({ title: "", content: "" })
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
          <h2 className="text-2xl font-black">Notes</h2>
          <p className="text-muted-foreground">Create and organize your study notes</p>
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
              Start creating notes to keep track of important information.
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
                <div className="flex h-10 w-10 items-center justify-center border-4 border-foreground bg-accent">
                  <FileText className="h-5 w-5 text-white" />
                </div>
                <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => openEditModal(note)}
                    className="p-2 hover:bg-secondary border-2 border-foreground"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(note.id)}
                    className="p-2 hover:bg-destructive/10 border-2 border-foreground"
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </button>
                </div>
              </div>
              <h3 className="font-bold">{note.title}</h3>
              {note.content && <p className="text-sm text-muted-foreground mt-1 line-clamp-3">{note.content}</p>}
              <p className="text-xs text-muted-foreground mt-2">{new Date(note.updated_at).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-2xl border-4 border-foreground bg-background p-6 shadow-[8px_8px_0px_0px_#0a0a0a]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">{editingNote ? "Edit Note" : "New Note"}</h3>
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
                  placeholder="Note title"
                />
              </div>
              <div className="space-y-2">
                <Label className="font-bold">Content</Label>
                <Textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  rows={10}
                  className="border-4 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a]"
                  placeholder="Write your notes here..."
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
