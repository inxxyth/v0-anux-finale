"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { motion } from "framer-motion"
import {
  Clock,
  FolderPlus,
  Grid3x3,
  GripVertical,
  List,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Star,
  Tag,
  Trash2,
  Pencil,
  PanelRightClose,
  PanelRightOpen,
} from "lucide-react"
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels"
import { format } from "date-fns"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import { cn } from "@/lib/utils"
import { previewLines, readingMinutesFromWords, stripHtml, wordCountFromHtml } from "@/lib/notes/text-utils"
import type { NoteRow } from "@/lib/notes/types"
import { NoteEditorRich, type SelectionPayload } from "@/components/notes/note-editor-rich"
import { useNotesWorkspace } from "@/components/notes/use-notes-workspace"
import { materialCard, materialButton, materialIcon, materialTypography, dashboardComponents } from '@/lib/material-design'

type SortMode = "recent" | "alpha" | "subject"
type ViewMode = "grid" | "list"

export function NotesWorkspace() {
  const {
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
    createFolder,
    createNote,
    updateNote,
    deleteNote,
    folderColorPresets,
  } = useNotesWorkspace()

  const [search, setSearch] = useState("")
  const [sort, setSort] = useState<SortMode>("recent")
  const [view, setView] = useState<ViewMode>("grid")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [mobileEditorOpen, setMobileEditorOpen] = useState(false)
  const [aiPanelOpen, setAiPanelOpen] = useState(true)

  const [folderDialogOpen, setFolderDialogOpen] = useState(false)
  const [newFolderName, setNewFolderName] = useState("")
  const [newFolderColor, setNewFolderColor] = useState(folderColorPresets[0])
  const [renameId, setRenameId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState("")

  const selected = useMemo(() => notes.find((n) => n.id === selectedId) ?? null, [notes, selectedId])

  const [draftTitle, setDraftTitle] = useState("")
  const [draftContent, setDraftContent] = useState("")
  const [draftSubject, setDraftSubject] = useState("")
  const [draftTags, setDraftTags] = useState("")
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle")
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [selectionBar, setSelectionBar] = useState<SelectionPayload | null>(null)
  const [aiLoading, setAiLoading] = useState<string | null>(null)
  const [aiPanelText, setAiPanelText] = useState("")
  const [flashcards, setFlashcards] = useState<{ front: string; back: string }[]>([])
  const [flipIdx, setFlipIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)

  const [connectOpen, setConnectOpen] = useState(false)
  const [connectValue, setConnectValue] = useState("")

  const draftRef = useRef({
    title: "",
    content: "",
    subject: "",
    tags: "",
  })
  useEffect(() => {
    draftRef.current = {
      title: draftTitle,
      content: draftContent,
      subject: draftSubject,
      tags: draftTags,
    }
  }, [draftTitle, draftContent, draftSubject, draftTags])

  const lastLoadedId = useRef<string | null>(null)
  useEffect(() => {
    if (!selectedId) {
      lastLoadedId.current = null
      setDraftTitle("")
      setDraftContent("")
      setDraftSubject("")
      setDraftTags("")
      setConnectValue("")
      return
    }
    const n = notes.find((x) => x.id === selectedId)
    if (!n) return
    if (lastLoadedId.current === selectedId) return
    lastLoadedId.current = selectedId
    setDraftTitle(n.title)
    setDraftContent(n.content || "<p></p>")
    setDraftSubject(n.subject || "")
    setDraftTags((n.tags || []).join(", "))
    setConnectValue(n.linked_class || "")
  }, [selectedId, notes])

  const flushSave = useCallback(async () => {
    if (!selectedId) return
    const { title, content, subject, tags } = draftRef.current
    const tagArr = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
    await updateNote(selectedId, {
      title,
      content,
      subject: subject.trim() || null,
      tags: tagArr,
    })
  }, [selectedId, updateNote])

  const scheduleSave = useCallback(() => {
    if (!selectedId) return
    setSaveState("saving")
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(async () => {
      try {
        await flushSave()
        setSaveState("saved")
        setTimeout(() => setSaveState("idle"), 2000)
      } catch (e) {
        toast.error("Failed to save note")
        setSaveState("idle")
      }
    }, 800)
  }, [selectedId, flushSave])

  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current)
    }
  }, [])

  const filteredNotes = useMemo(() => {
    let list = [...notes]
    if (sidebarFilter === "starred") list = list.filter((n) => n.is_starred)
    if (sidebarFilter === "recent") {
      const t = Date.now() - 7 * 24 * 60 * 60 * 1000
      list = list.filter((n) => new Date(n.updated_at).getTime() >= t)
    }
    if (activeFolderId) list = list.filter((n) => n.folder_id === activeFolderId)
    if (tagFilter) list = list.filter((n) => (n.tags || []).includes(tagFilter))
    const q = search.trim().toLowerCase()
    if (q) {
      list = list.filter(
        (n) =>
          n.title.toLowerCase().includes(q) || stripHtml(n.content).toLowerCase().includes(q),
      )
    }
    if (sort === "recent") {
      list.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    } else if (sort === "alpha") {
      list.sort((a, b) => a.title.localeCompare(b.title))
    } else {
      list.sort((a, b) => (a.subject || "").localeCompare(b.subject || ""))
    }
    return list
  }, [notes, sidebarFilter, activeFolderId, tagFilter, search, sort])

  const selectNote = (id: string) => {
    setSelectedId(id)
    setSelectionBar(null)
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches) {
      setMobileEditorOpen(true)
    }
  }

  const handleNewNote = async () => {
    try {
      const n = await createNote()
      if (n) selectNote(n.id)
    } catch {
      toast.error("Could not create note — did you run the notes migration?")
    }
  }

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return
    try {
      await createFolder(newFolderName.trim(), newFolderColor)
      setNewFolderName("")
      setFolderDialogOpen(false)
      toast.success("Folder created")
    } catch {
      toast.error("Could not create folder")
    }
  }

  const runAi = async (action: string, selection?: string) => {
    setAiLoading(action)
    try {
      const res = await fetch("/api/notes/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          selection,
          noteContent: draftContent,
          noteTitle: draftTitle,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "AI request failed")
      if (["summarize", "gaps", "connect_class"].includes(action)) {
        setAiPanelText(data.text)
        setFlashcards([])
      } else if (action === "flashcards") {
        try {
          const m = data.text.match(/\[[\s\S]*\]/)
          const parsed = JSON.parse(m ? m[0] : data.text) as { front: string; back: string }[]
          setFlashcards(Array.isArray(parsed) ? parsed : [])
          setFlipIdx(0)
          setFlipped(false)
          setAiPanelText("")
        } catch {
          setAiPanelText(data.text)
        }
      } else {
        toast.message("AI result", { description: data.text.slice(0, 400) })
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "AI failed")
    } finally {
      setAiLoading(null)
      setSelectionBar(null)
    }
  }

  const words = wordCountFromHtml(draftContent)
  const readMin = readingMinutesFromWords(words)

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center gap-2 border-2 border-border bg-secondary p-8 rounded-lg">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className={cn(materialTypography.bodyMedium, "font-medium")}>Loading notes…</span>
      </div>
    )
  }

  return (
    <PanelGroup direction="horizontal" className="min-h-[calc(100vh-10rem)] flex gap-3">
      {/* Left sidebar - Material Design */}
      <Panel defaultSize={18} minSize={12} maxSize={30} className="flex flex-col">
        <aside className={cn("flex h-full shrink-0 flex-col border-2 border-border bg-card rounded-lg")}>
        <div className="border-b-2 border-border p-3">
          <p className={cn(materialTypography.labelSmall, "uppercase tracking-wide text-muted-foreground")}>Library</p>
          <div className="mt-2 space-y-1">
            {(
              [
                { id: "all" as const, label: "All Notes", filter: "all" as const },
                { id: "recent", label: "Recent", filter: "recent" as const },
                { id: "starred", label: "Starred", filter: "starred" as const },
              ] as const
            ).map((row) => (
              <button
                key={row.id}
                type="button"
                onClick={() => {
                  setSidebarFilter(row.filter)
                  setActiveFolderId(null)
                }}
                className={cn(
                  "flex w-full items-center justify-between border-2 border-transparent px-2 py-1.5 text-left text-sm font-medium transition-colors rounded-lg",
                  sidebarFilter === row.filter && !activeFolderId
                    ? "border-primary bg-primary text-primary-foreground"
                    : "hover:bg-secondary",
                )}
              >
                {row.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-b-2 border-border px-2 py-2">
          <span className={cn(materialTypography.labelSmall, "uppercase")}>Folders</span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className={cn("h-7 border-2 border-border px-2 text-xs font-medium")}
            onClick={() => setFolderDialogOpen(true)}
          >
            <FolderPlus className="mr-1 h-3 w-3" />
            New
          </Button>
        </div>
        <ScrollArea className="max-h-[200px] lg:max-h-[220px]">
          <div className="space-y-1 p-2">
            {folders.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setActiveFolderId(f.id)
                  setSidebarFilter("all")
                }}
                className={cn(
                  "flex w-full items-center gap-2 border-2 px-2 py-1.5 text-left text-sm font-medium rounded-lg",
                  activeFolderId === f.id
                    ? "border-primary bg-secondary"
                    : "border-transparent hover:bg-secondary",
                )}
              >
                <span className="h-3 w-3 shrink-0 rounded-full border border-border" style={{ background: f.color }} />
                <span className="truncate">{f.name}</span>
                <span className="ml-auto text-xs text-muted-foreground">{folderNoteCounts[f.id] || 0}</span>
              </button>
            ))}
          </div>
        </ScrollArea>

        <div className="mt-auto border-t-2 border-border p-2">
          <p className={cn(materialTypography.labelSmall, "mb-2 uppercase text-muted-foreground")}>Tags</p>
          <div className="flex flex-wrap gap-1">
            {tagCloud.length === 0 && <span className="text-xs text-muted-foreground">No tags yet</span>}
            {tagCloud.map(([tag, count]) => (
              <button
                key={tag}
                type="button"
                onClick={() => setTagFilter(tagFilter === tag ? null : tag)}
                className={cn(
                  "border-2 px-1.5 py-0.5 text-[10px] font-medium rounded-full",
                  tagFilter === tag ? "border-primary bg-primary text-primary-foreground" : "border-border bg-secondary",
                )}
              >
                {tag}
                <span className="ml-1 opacity-70">{count}</span>
              </button>
            ))}
          </div>
        </div>
      </aside>
      </Panel>

      <PanelResizeHandle className="relative w-1.5 bg-border hover:bg-primary/50 transition-colors rounded-full cursor-col-resize flex items-center justify-center">
        <GripVertical className="h-4 w-4 text-muted-foreground opacity-50" />
      </PanelResizeHandle>

      {/* Center - Material Design */}
      <Panel minSize={30} className="flex flex-col">
      <main className={cn("flex h-full min-w-0 flex-1 flex-col border-2 border-border bg-card rounded-lg")}>
        <div className="flex flex-wrap items-center gap-2 border-b-2 border-border p-2">
          <div className="relative min-w-[160px] flex-1">
            <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes…"
              className="h-10 border-2 border-border pl-8 font-medium focus:border-primary"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortMode)}
            className="h-10 border-2 border-border bg-card px-2 text-sm font-medium focus:border-primary focus:outline-none rounded-lg"
          >
            <option value="recent">Recent</option>
            <option value="alpha">Alphabetical</option>
            <option value="subject">By subject</option>
          </select>
          <div className="flex border-2 border-border rounded-lg overflow-hidden">
            <Button
              type="button"
              variant={view === "grid" ? "default" : "ghost"}
              size="sm"
              className="rounded-none border-0"
              onClick={() => setView("grid")}
            >
              <Grid3x3 className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant={view === "list" ? "default" : "ghost"}
              size="sm"
              className="rounded-none border-0"
              onClick={() => setView("list")}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
          <Button
            type="button"
            className={cn(materialButton.contained)}
            onClick={handleNewNote}
          >
            <Plus className="mr-1 h-4 w-4" />
            New Note
          </Button>
        </div>

        <ScrollArea className="flex-1 p-2">
          {filteredNotes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Tag className="mb-2 h-10 w-10 opacity-30" />
              <p className={cn(materialTypography.bodyMedium, "text-muted-foreground")}>No notes match.</p>
            </div>
          ) : view === "grid" ? (
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {filteredNotes.map((n) => (
                <NoteCard
                  key={n.id}
                  note={n}
                  selected={n.id === selectedId}
                  variant="grid"
                  onOpen={() => selectNote(n.id)}
                  onRename={() => {
                    setRenameId(n.id)
                    setRenameValue(n.title)
                  }}
                  onStar={async () => {
                    try {
                      await updateNote(n.id, { is_starred: !n.is_starred })
                    } catch {
                      toast.error("Update failed")
                    }
                  }}
                  onDelete={async () => {
                    if (!confirm("Delete this note?")) return
                    try {
                      await deleteNote(n.id)
                      if (selectedId === n.id) setSelectedId(null)
                    } catch {
                      toast.error("Delete failed")
                    }
                  }}
                  onMove={async (folderId: string | null) => {
                    try {
                      await updateNote(n.id, { folder_id: folderId })
                    } catch {
                      toast.error("Move failed")
                    }
                  }}
                  folders={folders}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredNotes.map((n) => (
                <NoteCard
                  key={n.id}
                  note={n}
                  selected={n.id === selectedId}
                  variant="list"
                  onOpen={() => selectNote(n.id)}
                  onRename={() => {
                    setRenameId(n.id)
                    setRenameValue(n.title)
                  }}
                  onStar={async () => {
                    try {
                      await updateNote(n.id, { is_starred: !n.is_starred })
                    } catch {
                      toast.error("Update failed")
                    }
                  }}
                  onDelete={async () => {
                    if (!confirm("Delete this note?")) return
                    try {
                      await deleteNote(n.id)
                      if (selectedId === n.id) setSelectedId(null)
                    } catch {
                      toast.error("Delete failed")
                    }
                  }}
                  onMove={async (folderId: string | null) => {
                    try {
                      await updateNote(n.id, { folder_id: folderId })
                    } catch {
                      toast.error("Move failed")
                    }
                  }}
                  folders={folders}
                />
              ))}
            </div>
          )}
        </ScrollArea>
      </main>
      </Panel>

      <PanelResizeHandle className="relative w-1.5 bg-border hover:bg-primary/50 transition-colors rounded-full cursor-col-resize flex items-center justify-center">
        <GripVertical className="h-4 w-4 text-muted-foreground opacity-50" />
      </PanelResizeHandle>

      {/* Right editor — desktop - Material Design */}
      <Panel defaultSize={25} minSize={20} maxSize={40} className="hidden lg:flex flex-col">
      <aside
        className={cn(
          "flex h-full shrink-0 flex-col border-2 border-border bg-card rounded-lg",
          !selected && "opacity-90",
        )}
      >
        <EditorChrome
          selected={selected}
          draftTitle={draftTitle}
          setDraftTitle={setDraftTitle}
          draftSubject={draftSubject}
          setDraftSubject={setDraftSubject}
          draftTags={draftTags}
          setDraftTags={setDraftTags}
          draftContent={draftContent}
          setDraftContent={setDraftContent}
          scheduleSave={scheduleSave}
          saveState={saveState}
          words={words}
          readMin={readMin}
          subjects={subjects}
          selectionBar={selectionBar}
          setSelectionBar={setSelectionBar}
          aiPanelOpen={aiPanelOpen}
          setAiPanelOpen={setAiPanelOpen}
          aiLoading={aiLoading}
          runAi={runAi}
          aiPanelText={aiPanelText}
          flashcards={flashcards}
          flipIdx={flipIdx}
          setFlipIdx={setFlipIdx}
          flipped={flipped}
          setFlipped={setFlipped}
          connectOpen={connectOpen}
          setConnectOpen={setConnectOpen}
          connectValue={connectValue}
          setConnectValue={setConnectValue}
          selectedId={selectedId}
          updateNote={updateNote}
        />
      </aside>
      </Panel>

      {/* Mobile sheet */}
      <Sheet open={mobileEditorOpen} onOpenChange={setMobileEditorOpen}>
        <SheetContent side="right" className="w-full border-l-[4px] border-foreground p-0 sm:max-w-full">
          <SheetHeader className="border-b-[3px] border-foreground px-4 py-3">
            <SheetTitle className="font-black">Note</SheetTitle>
          </SheetHeader>
          <div className="h-[calc(100vh-5rem)] overflow-y-auto p-4">
            <EditorChrome
              selected={selected}
              draftTitle={draftTitle}
              setDraftTitle={setDraftTitle}
              draftSubject={draftSubject}
              setDraftSubject={setDraftSubject}
              draftTags={draftTags}
              setDraftTags={setDraftTags}
              draftContent={draftContent}
              setDraftContent={setDraftContent}
              scheduleSave={scheduleSave}
              saveState={saveState}
              words={words}
              readMin={readMin}
              subjects={subjects}
              selectionBar={selectionBar}
              setSelectionBar={setSelectionBar}
              aiPanelOpen={aiPanelOpen}
              setAiPanelOpen={setAiPanelOpen}
              aiLoading={aiLoading}
              runAi={runAi}
              aiPanelText={aiPanelText}
              flashcards={flashcards}
              flipIdx={flipIdx}
              setFlipIdx={setFlipIdx}
              flipped={flipped}
              setFlipped={setFlipped}
              connectOpen={connectOpen}
              setConnectOpen={setConnectOpen}
              connectValue={connectValue}
              setConnectValue={setConnectValue}
              selectedId={selectedId}
              updateNote={updateNote}
            />
          </div>
        </SheetContent>
      </Sheet>

      <Dialog open={folderDialogOpen} onOpenChange={setFolderDialogOpen}>
        <DialogContent className={cn(materialCard.elevated, "border-2 border-border")}>
          <DialogHeader>
            <DialogTitle className={cn(materialTypography.headlineSmall)}>New folder</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label className={cn(materialTypography.labelMedium)}>Name</Label>
            <Input
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              className="border-2 border-border focus:border-primary"
            />
            <div className="flex flex-wrap gap-2 pt-2">
              {folderColorPresets.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={cn(
                    "h-8 w-8 rounded-full border-2 border-border",
                    newFolderColor === c && "ring-2 ring-offset-2 ring-primary",
                  )}
                  style={{ background: c }}
                  onClick={() => setNewFolderColor(c)}
                />
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button className={cn(materialButton.contained)} onClick={handleCreateFolder}>
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!renameId} onOpenChange={(o) => !o && setRenameId(null)}>
        <DialogContent className={cn(materialCard.elevated, "border-2 border-border")}>
          <DialogHeader>
            <DialogTitle className={cn(materialTypography.headlineSmall)}>Rename note</DialogTitle>
          </DialogHeader>
          <Input
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            className="border-2 border-border focus:border-primary"
          />
          <DialogFooter>
            <Button
              className={cn(materialButton.contained)}
              onClick={async () => {
                if (renameId && renameValue.trim()) {
                  try {
                    await updateNote(renameId, { title: renameValue.trim() })
                    if (selectedId === renameId) setDraftTitle(renameValue.trim())
                    setRenameId(null)
                  } catch {
                    toast.error("Rename failed")
                  }
                }
              }}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PanelGroup>
  )
}

function NoteCard({
  note,
  selected,
  variant,
  onOpen,
  onRename,
  onStar,
  onDelete,
  onMove,
  folders,
}: {
  note: NoteRow
  selected: boolean
  variant: "grid" | "list"
  onOpen: () => void
  onRename: () => void
  onStar: () => void
  onDelete: () => void
  onMove: (folderId: string | null) => void
  folders: { id: string; name: string; color: string }[]
}) {
  const wc = wordCountFromHtml(note.content)
  const prev = previewLines(note.content, 120)
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <button
          type="button"
          onClick={onOpen}
          className={cn(
            "w-full border-2 border-border bg-secondary p-3 text-left rounded-lg transition-transform hover:-translate-y-0.5",
            selected && "ring-2 ring-primary",
            variant === "list" && "flex gap-3",
          )}
        >
          {variant === "grid" ? (
            <>
              <div className="flex items-start justify-between gap-2">
                <h3 className={cn(materialTypography.titleSmall, "leading-tight line-clamp-2")}>{note.title || "Untitled"}</h3>
                <div
                  role="button"
                  tabIndex={0}
                  className="shrink-0 rounded border-2 border-transparent p-0.5 hover:border-border cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation()
                    onStar()
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.stopPropagation()
                      onStar()
                    }
                  }}
                  aria-label={note.is_starred ? "Unstar" : "Star"}
                >
                  <Star
                    className={cn("h-4 w-4", note.is_starred ? "fill-yellow-400 text-yellow-500" : "opacity-30")}
                  />
                </div>
              </div>
              <p className={cn(materialTypography.bodySmall, "mt-2 line-clamp-2 text-muted-foreground")}>{prev || "No content"}</p>
              <div className={cn(materialTypography.labelSmall, "mt-2 flex flex-wrap items-center gap-2 uppercase text-muted-foreground")}>
                {note.subject && (
                  <span className="border border-border bg-card px-1 rounded">{note.subject}</span>
                )}
                <span>{format(new Date(note.updated_at), "MMM d")}</span>
                <span>{wc} words</span>
              </div>
            </>
          ) : (
            <>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className={cn(materialTypography.titleSmall, "truncate")}>{note.title || "Untitled"}</h3>
                  {note.is_starred && <Star className="h-4 w-4 shrink-0 fill-yellow-400 text-yellow-500" />}
                </div>
                <p className={cn(materialTypography.bodySmall, "line-clamp-2 text-muted-foreground")}>{prev}</p>
              </div>
              <div className={cn(materialTypography.labelSmall, "shrink-0 text-right text-muted-foreground")}>
                <div>{note.subject || "—"}</div>
                <div>{format(new Date(note.updated_at), "MMM d")}</div>
                <div>{wc} w</div>
              </div>
            </>
          )}
        </button>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem onClick={onRename}>
          <Pencil className="mr-2 h-4 w-4" />
          Rename
        </ContextMenuItem>
        <ContextMenuSub>
          <ContextMenuSubTrigger>Move to folder</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem onClick={() => onMove(null)}>None</ContextMenuItem>
            {folders.map((f) => (
              <ContextMenuItem key={f.id} onClick={() => onMove(f.id)}>
                {f.name}
              </ContextMenuItem>
            ))}
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuItem onClick={onStar}>
          <Star className="mr-2 h-4 w-4" />
          {note.is_starred ? "Unstar" : "Star"}
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem className="text-destructive" onClick={onDelete}>
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}

function EditorChrome({
  selected,
  draftTitle,
  setDraftTitle,
  draftSubject,
  setDraftSubject,
  draftTags,
  setDraftTags,
  draftContent,
  setDraftContent,
  scheduleSave,
  saveState,
  words,
  readMin,
  subjects,
  selectionBar,
  setSelectionBar,
  aiPanelOpen,
  setAiPanelOpen,
  aiLoading,
  runAi,
  aiPanelText,
  flashcards,
  flipIdx,
  setFlipIdx,
  flipped,
  setFlipped,
  connectOpen,
  setConnectOpen,
  connectValue,
  setConnectValue,
  selectedId,
  updateNote,
}: {
  selected: NoteRow | null
  draftTitle: string
  setDraftTitle: (v: string) => void
  draftSubject: string
  setDraftSubject: (v: string) => void
  draftTags: string
  setDraftTags: (v: string) => void
  draftContent: string
  setDraftContent: (v: string) => void
  scheduleSave: () => void
  saveState: "idle" | "saving" | "saved"
  words: number
  readMin: number
  subjects: string[]
  selectionBar: SelectionPayload | null
  setSelectionBar: (v: SelectionPayload | null) => void
  aiPanelOpen: boolean
  setAiPanelOpen: (v: boolean) => void
  aiLoading: string | null
  runAi: (a: string, s?: string) => Promise<void>
  aiPanelText: string
  flashcards: { front: string; back: string }[]
  flipIdx: number
  setFlipIdx: (n: number | ((p: number) => number)) => void
  flipped: boolean
  setFlipped: (v: boolean) => void
  connectOpen: boolean
  setConnectOpen: (v: boolean) => void
  connectValue: string
  setConnectValue: (v: string) => void
  selectedId: string | null
  updateNote: (id: string, p: Partial<NoteRow>) => Promise<unknown>
}) {
  if (!selected || !selectedId) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
        <Sparkles className="h-10 w-10 opacity-30" />
        <p className={cn(materialTypography.bodyMedium, "text-muted-foreground")}>Select a note to edit</p>
      </div>
    )
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between border-b-2 border-border px-2 py-2">
        <span className={cn(materialTypography.labelSmall, "uppercase text-muted-foreground")}>Editor</span>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-8 border-2 border-border"
          onClick={() => setAiPanelOpen(!aiPanelOpen)}
        >
          {aiPanelOpen ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
          <span className={cn(materialTypography.labelSmall, "ml-1 hidden sm:inline")}>AI</span>
        </Button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="relative min-h-0 min-w-0 flex-1 overflow-y-auto p-3">
          <Input
            value={draftTitle}
            onChange={(e) => {
              setDraftTitle(e.target.value)
              scheduleSave()
            }}
            className={cn(materialTypography.headlineSmall, "mb-2 border-2 border-border focus:border-primary")}
            placeholder="Title"
          />
          <div className="mb-2 flex flex-col gap-2 sm:flex-row">
            <div className="flex-1">
              <Label className={cn(materialTypography.labelSmall, "uppercase")}>Subject</Label>
              <Input
                list="subject-suggestions"
                value={draftSubject}
                onChange={(e) => {
                  setDraftSubject(e.target.value)
                  scheduleSave()
                }}
                placeholder="e.g. Physics"
                className="mt-1 border-2 border-border font-medium focus:border-primary"
              />
              <datalist id="subject-suggestions">
                {subjects.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>
            <div className="flex-1">
              <Label className={cn(materialTypography.labelSmall, "uppercase")}>Tags (comma-separated)</Label>
              <Input
                value={draftTags}
                onChange={(e) => {
                  setDraftTags(e.target.value)
                  scheduleSave()
                }}
                placeholder="exam, chapter-4"
                className="mt-1 border-2 border-border font-medium focus:border-primary"
              />
            </div>
          </div>

          <NoteEditorRich
            content={draftContent}
            onChange={(html) => {
              setDraftContent(html)
              scheduleSave()
            }}
            onSelectionText={setSelectionBar}
            className="min-h-[200px]"
          />

          <div className={cn(materialTypography.bodySmall, "mt-3 flex flex-wrap items-center justify-between gap-2 border-t-2 border-border pt-2 font-medium text-muted-foreground")}>
            <span>
              {words} words · ~{readMin} min read
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {saveState === "saving" && "Saving…"}
              {saveState === "saved" && "Saved"}
              {saveState === "idle" && " "}
            </span>
          </div>

          {selectionBar && (
            <div
              className="pointer-events-auto fixed z-[200] flex max-w-[90vw] flex-wrap items-center gap-1 border-2 border-border bg-card p-1 rounded-lg shadow-lg"
              style={{
                top: selectionBar.y + window.scrollY - 44,
                left: selectionBar.x,
                transform: "translate(-50%, -100%)",
              }}
            >
              {(["explain", "simplify", "elaborate", "quiz"] as const).map((a) => (
                <Button
                  key={a}
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={!!aiLoading}
                  className="h-7 border-2 border-border px-2 text-[10px] font-medium uppercase rounded"
                  onClick={() => runAi(a, selectionBar.text)}
                >
                  {aiLoading === a ? <Loader2 className="h-3 w-3 animate-spin" /> : a.replace("_", " ")}
                </Button>
              ))}
            </div>
          )}
        </div>

        {aiPanelOpen && (
          <div className="flex w-full shrink-0 flex-col border-t-2 border-border bg-secondary lg:w-[44%] lg:border-l-2 lg:border-t-0">
            <ScrollArea className="h-[280px] lg:h-full">
              <div className="space-y-2 p-3">
                <p className={cn(materialTypography.labelSmall, "uppercase text-muted-foreground")}>AI tools</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full justify-start border-2 border-border font-medium"
                  disabled={!!aiLoading}
                  onClick={() => runAi("summarize")}
                >
                  {aiLoading === "summarize" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Summarize these notes
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full justify-start border-2 border-border font-medium"
                  disabled={!!aiLoading}
                  onClick={() => runAi("flashcards")}
                >
                  {aiLoading === "flashcards" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Generate flashcards
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full justify-start border-2 border-border font-medium"
                  disabled={!!aiLoading}
                  onClick={() => runAi("gaps")}
                >
                  {aiLoading === "gaps" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Find gaps
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full justify-start border-2 border-border font-medium"
                  onClick={() => setConnectOpen(true)}
                >
                  Connect to class
                </Button>

                {aiPanelText && (
                  <div className="border-2 border-border bg-card p-2 text-sm font-medium rounded-lg">
                    <pre className="whitespace-pre-wrap font-sans">{aiPanelText}</pre>
                  </div>
                )}

                {flashcards.length > 0 && (
                  <div className="space-y-2">
                    <div
                      className="relative min-h-[120px] cursor-pointer border-2 border-border bg-card p-4 rounded-lg"
                      onClick={() => setFlipped(!flipped)}
                    >
                      <div className="font-medium">
                        {!flipped ? (
                          <p className="text-sm">{flashcards[flipIdx]?.front}</p>
                        ) : (
                          <p className="text-sm text-muted-foreground">{flashcards[flipIdx]?.back}</p>
                        )}
                      </div>
                      <p className={cn(materialTypography.labelSmall, "mt-2 text-muted-foreground")}>Tap to flip · {flipIdx + 1}/{flashcards.length}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="border-2 border-border"
                        disabled={flipIdx <= 0}
                        onClick={(e) => {
                          e.stopPropagation()
                          setFlipIdx((i) => i - 1)
                          setFlipped(false)
                        }}
                      >
                        Prev
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="border-2 border-border"
                        disabled={flipIdx >= flashcards.length - 1}
                        onClick={(e) => {
                          e.stopPropagation()
                          setFlipIdx((i) => i + 1)
                          setFlipped(false)
                        }}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        )}
      </div>

      <Dialog open={connectOpen} onOpenChange={setConnectOpen}>
        <DialogContent className={cn(materialCard.elevated, "border-2 border-border")}>
          <DialogHeader>
            <DialogTitle className={cn(materialTypography.headlineSmall)}>Link to class</DialogTitle>
          </DialogHeader>
          <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>Describe the class or assignment this note supports.</p>
          <Input
            value={connectValue}
            onChange={(e) => setConnectValue(e.target.value)}
            className="border-2 border-border focus:border-primary"
            placeholder="e.g. AP Physics — Unit 4 lab"
          />
          <DialogFooter className="flex gap-2">
            <Button
              variant="outline"
              className="border-2 border-border"
              onClick={async () => {
                try {
                  await runAi("connect_class")
                  setConnectOpen(false)
                } catch {
                  /* toast in runAi */
                }
              }}
            >
              <Sparkles className="mr-2 h-4 w-4" />
              AI suggest link
            </Button>
            <Button
              className={cn(materialButton.contained)}
              onClick={async () => {
                try {
                  await updateNote(selectedId, { linked_class: connectValue.trim() || null })
                  toast.success("Saved class link")
                  setConnectOpen(false)
                } catch {
                  toast.error("Save failed")
                }
              }}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
