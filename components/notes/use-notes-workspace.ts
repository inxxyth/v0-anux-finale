"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { NoteFolder, NoteRow } from "@/lib/notes/types"

export type SidebarFilter = "all" | "recent" | "starred"

const FOLDER_COLORS = ["#2563eb", "#dc2626", "#16a34a", "#ca8a04", "#9333ea", "#0d9488", "#ea580c"]

export function useNotesWorkspace() {
  const [userId, setUserId] = useState<string | null>(null)
  const [folders, setFolders] = useState<NoteFolder[]>([])
  const [notes, setNotes] = useState<NoteRow[]>([])
  const [loading, setLoading] = useState(true)
  const [sidebarFilter, setSidebarFilter] = useState<SidebarFilter>("all")
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null)
  const [tagFilter, setTagFilter] = useState<string | null>(null)

  const supabase = useMemo(() => createClient(), [])

  const refresh = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      setUserId(null)
      setLoading(false)
      return
    }
    setUserId(user.id)

    const [{ data: folderRows }, { data: noteRows }] = await Promise.all([
      supabase.from("note_folders").select("*").eq("user_id", user.id).order("name"),
      supabase.from("notes").select("*").eq("user_id", user.id).order("updated_at", { ascending: false }),
    ])

    setFolders((folderRows as NoteFolder[]) || [])
    setNotes((noteRows as NoteRow[]) || [])
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const createFolder = useCallback(
    async (name: string, color: string) => {
      if (!userId) return null
      const { data, error } = await supabase
        .from("note_folders")
        .insert({ user_id: userId, name: name.trim(), color })
        .select()
        .single()
      if (error) throw error
      const f = data as NoteFolder
      setFolders((prev) => [...prev, f].sort((a, b) => a.name.localeCompare(b.name)))
      return f
    },
    [supabase, userId],
  )

  const deleteFolder = useCallback(
    async (folderId: string) => {
      const { error } = await supabase.from("note_folders").delete().eq("id", folderId)
      if (error) throw error
      setFolders((prev) => prev.filter((f) => f.id !== folderId))
      setNotes((prev) => prev.map((n) => (n.folder_id === folderId ? { ...n, folder_id: null } : n)))
      if (activeFolderId === folderId) setActiveFolderId(null)
    },
    [supabase, activeFolderId],
  )

  const createNote = useCallback(async () => {
    if (!userId) return null
    const { data, error } = await supabase
      .from("notes")
      .insert({
        user_id: userId,
        title: "Untitled note",
        content: "<p></p>",
        folder_id: activeFolderId,
        subject: null,
        tags: [],
        is_starred: false,
      })
      .select()
      .single()
    if (error) throw error
    const n = data as NoteRow
    setNotes((prev) => [n, ...prev])
    return n
  }, [supabase, userId, activeFolderId])

  const updateNote = useCallback(
    async (id: string, patch: Partial<NoteRow>) => {
      const { data, error } = await supabase.from("notes").update(patch).eq("id", id).select().single()
      if (error) throw error
      const n = data as NoteRow
      setNotes((prev) => prev.map((x) => (x.id === id ? n : x)))
      return n
    },
    [supabase],
  )

  const deleteNote = useCallback(
    async (id: string) => {
      const { error } = await supabase.from("notes").delete().eq("id", id)
      if (error) throw error
      setNotes((prev) => prev.filter((n) => n.id !== id))
    },
    [supabase],
  )

  const folderNoteCounts = useMemo(() => {
    const m: Record<string, number> = {}
    for (const n of notes) {
      if (n.folder_id) {
        m[n.folder_id] = (m[n.folder_id] || 0) + 1
      }
    }
    return m
  }, [notes])

  const tagCloud = useMemo(() => {
    const m: Record<string, number> = {}
    for (const n of notes) {
      for (const t of n.tags || []) {
        const k = t.trim()
        if (k) m[k] = (m[k] || 0) + 1
      }
    }
    return Object.entries(m)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 24)
  }, [notes])

  const subjects = useMemo(() => {
    const s = new Set<string>()
    for (const n of notes) {
      if (n.subject?.trim()) s.add(n.subject.trim())
    }
    return Array.from(s).sort()
  }, [notes])

  return {
    supabase,
    userId,
    loading,
    folders,
    notes,
    folderNoteCounts,
    tagCloud,
    subjects,
    sidebarFilter,
    setSidebarFilter,
    activeFolderId,
    setActiveFolderId,
    tagFilter,
    setTagFilter,
    refresh,
    createFolder,
    deleteFolder,
    createNote,
    updateNote,
    deleteNote,
    folderColorPresets: FOLDER_COLORS,
  }
}
