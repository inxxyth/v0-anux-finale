"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { motion } from "framer-motion"
import { Sparkles, Plus, Search, Trash2, Star, Loader2, Wand2, FileText, MessageSquare, Zap, X, Send } from "lucide-react"
import { format } from "date-fns"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import { stripHtml } from "@/lib/notes/text-utils"
import type { NoteRow } from "@/lib/notes/types"
import { NoteEditorRich } from "@/components/notes/note-editor-rich"
import { useNotesWorkspace } from "@/components/notes/use-notes-workspace"

interface ChatMsg { role: "user" | "assistant"; content: string }

export function AiNotesWorkspace() {
  const { loading, notes, createNote, updateNote, deleteNote } = useNotesWorkspace()
  const [search, setSearch] = useState("")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showAi, setShowAi] = useState(false)
  const [chatMessages, setChatMessages] = useState<ChatMsg[]>([])
  const [chatInput, setChatInput] = useState("")
  const [aiLoading, setAiLoading] = useState(false)
  const [aiPrompt, setAiPrompt] = useState("")
  const [draftTitle, setDraftTitle] = useState("")
  const [draftContent, setDraftContent] = useState("")
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const selected = useMemo(() => notes.find((n) => n.id === selectedId) ?? null, [notes, selectedId])
  const chatEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!selectedId) { setDraftTitle(""); setDraftContent(""); return }
    const n = notes.find((x) => x.id === selectedId)
    if (n) { setDraftTitle(n.title); setDraftContent(n.content || "<p></p>") }
  }, [selectedId, notes])

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }) }, [chatMessages])

  const filteredNotes = useMemo(() => {
    let list = [...notes]
    const q = search.trim().toLowerCase()
    if (q) list = list.filter((n) => n.title.toLowerCase().includes(q) || stripHtml(n.content).toLowerCase().includes(q))
    list.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    return list
  }, [notes, search])

  const scheduleSave = useCallback(() => {
    if (!selectedId) return
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(async () => {
      try { await updateNote(selectedId, { title: draftTitle, content: draftContent }) }
      catch { toast.error("Failed to save") }
    }, 800)
  }, [selectedId, draftTitle, draftContent, updateNote])

  const handleCreateWithAi = async () => {
    if (!aiPrompt.trim()) return
    setAiLoading(true)
    try {
      const res = await fetch("/api/notes/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "create", selection: aiPrompt }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "AI failed")
      const n = await createNote()
      if (n) { await updateNote(n.id, { title: data.title || "AI Note", content: data.text || "<p></p>" }); setSelectedId(n.id); toast.success("AI note created!") }
      setAiPrompt(""); setShowAi(false)
    } catch (e) { toast.error(e instanceof Error ? e.message : "AI failed") } finally { setAiLoading(false) }
  }

  const sendChat = async () => {
    if (!chatInput.trim() || !selected) return
    const msg = chatInput.trim()
    setChatMessages((p) => [...p, { role: "user", content: msg }])
    setChatInput(""); setAiLoading(true)
    try {
      const res = await fetch("/api/notes/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "chat", selection: msg, noteContent: draftContent, noteTitle: draftTitle }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Chat failed")
      setChatMessages((p) => [...p, { role: "assistant", content: data.text }])
    } catch (e) { toast.error(e instanceof Error ? e.message : "Chat failed") } finally { setAiLoading(false) }
  }

  const runEnhance = async (action: string) => {
    if (!selected) return
    setAiLoading(true)
    try {
      const res = await fetch("/api/notes/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, noteContent: draftContent, noteTitle: draftTitle }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Enhance failed")
      if (action === "summarize") setChatMessages((p) => [...p, { role: "assistant", content: `**Summary:**\n\n${data.text}` }])
      else { setDraftContent(data.text); scheduleSave(); toast.success("Updated with AI!") }
      setShowAi(true)
    } catch (e) { toast.error(e instanceof Error ? e.message : "Enhance failed") } finally { setAiLoading(false) }
  }

  const handleDelete = async (id: string) => { if (!confirm("Delete?")) return; try { await deleteNote(id); if (selectedId === id) setSelectedId(null); toast.success("Deleted") } catch { toast.error("Delete failed") } }
  const handleStar = async (id: string, star: boolean) => { try { await updateNote(id, { is_starred: !star }) } catch { toast.error("Update failed") } }
  const handleManualCreate = async () => { const n = await createNote(); if (n) setSelectedId(n.id) }

  if (loading) return <div className="flex min-h-[400px] items-center justify-center gap-2 border-2 border-border bg-secondary p-8 rounded-lg"><Loader2 className="h-8 w-8 animate-spin text-primary" /><span className="font-medium">Loading AI Notes Studio…</span></div>

  return (
    <div className="flex flex-col gap-4 h-[calc(100vh-10rem)]">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="border-2 border-foreground bg-gradient-to-r from-purple-100 via-pink-50 to-blue-100 dark:from-purple-950/40 dark:via-pink-950/30 dark:to-blue-950/40 p-5 rounded-lg shadow-[4px_4px_0px_0px_#0a0a0a]">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-foreground bg-primary shadow-[3px_3px_0px_0px_#0a0a0a]"><Sparkles className="h-5 w-5 text-white" /></div>
          <div><h2 className="text-lg font-black">AI Notes Studio</h2><p className="text-xs text-muted-foreground">Create notes with AI or enhance existing ones</p></div>
        </div>
        <div className="flex gap-2">
          <Input placeholder="Ask AI to create a note…" value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} className="border-2 border-foreground shadow-[3px_3px_0px_0px_#0a0a0a] bg-white/80 dark:bg-black/40" />
          <Button onClick={handleCreateWithAi} disabled={aiLoading || !aiPrompt.trim()} className="border-2 border-foreground shadow-[3px_3px_0px_0px_#0a0a0a] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all bg-gradient-to-r from-purple-500 to-blue-500 text-white">
            {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />} Create
          </Button>
          <Button variant="outline" onClick={handleManualCreate} className="border-2 border-foreground shadow-[3px_3px_0px_0px_#0a0a0a]"><Plus className="h-4 w-4 mr-1" /> Manual</Button>
        </div>
      </motion.div>

      <div className="flex flex-1 gap-3 min-h-0">
        <div className="flex w-[280px] shrink-0 flex-col gap-3 min-h-0">
          <div className="relative"><Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input placeholder="Search notes…" value={search} onChange={(e) => setSearch(e.target.value)} className="border-2 border-foreground pl-8 shadow-[3px_3px_0px_0px_#0a0a0a]" /></div>
          <ScrollArea className="flex-1 border-2 border-foreground bg-card rounded-lg shadow-[3px_3px_0px_0px_#0a0a0a]">
            <div className="p-2 space-y-2">
              {filteredNotes.length === 0 && <div className="text-center py-8 text-sm text-muted-foreground">No notes yet. Create one above!</div>}
              {filteredNotes.map((n) => (
                <div key={n.id} onClick={() => setSelectedId(n.id)} className={cn("w-full text-left border-2 rounded-lg p-3 transition-all shadow-[2px_2px_0px_0px_#0a0a0a] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#0a0a0a] cursor-pointer", selectedId === n.id ? "border-primary bg-primary/10" : "border-border bg-secondary hover:border-foreground")}>
                  <div className="flex items-center gap-2 mb-1">
                    <FileText className="h-4 w-4 text-primary shrink-0" />
                    <span className="font-bold text-sm truncate flex-1">{n.title || "Untitled"}</span>
                    <button type="button" onClick={(e) => { e.stopPropagation(); handleStar(n.id, n.is_starred) }} className="shrink-0"><Star className={cn("h-3.5 w-3.5", n.is_starred ? "fill-yellow-400 text-yellow-500" : "opacity-30")} /></button>
                    <button type="button" onClick={(e) => { e.stopPropagation(); handleDelete(n.id) }} className="shrink-0 text-destructive/60 hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">{stripHtml(n.content).slice(0, 120) || "No content"}</p>
                  <div className="flex items-center gap-2 mt-1 text-[10px] text-muted-foreground"><span>{format(new Date(n.updated_at), "MMM d")}</span><span>{stripHtml(n.content).length} chars</span></div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>

        <div className="flex flex-1 flex-col min-h-0 border-2 border-foreground bg-card rounded-lg shadow-[3px_3px_0px_0px_#0a0a0a]">
          {selected ? (
            <>
              <div className="flex items-center justify-between border-b-2 border-foreground p-3">
                <Input value={draftTitle} onChange={(e) => setDraftTitle(e.target.value)} onBlur={scheduleSave} className="border-2 border-foreground font-bold text-lg bg-transparent" placeholder="Note title" />
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setShowAi(!showAi)} className="border-2 border-foreground"><MessageSquare className="h-4 w-4 mr-1" /> AI</Button>
                </div>
              </div>
              <div className="flex flex-1 min-h-0 overflow-hidden">
                <ScrollArea className="flex-1 p-3">
                  <NoteEditorRich content={draftContent} onChange={setDraftContent} onSelectionText={() => {}} placeholder="Start writing or use AI to enhance..." />
                </ScrollArea>
                {showAi && (
                  <div className="w-80 border-l-2 border-foreground flex flex-col bg-secondary">
                    <div className="p-3 border-b-2 border-foreground">
                      <h3 className="font-bold text-sm flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" /> AI Assistant</h3>
                    </div>
                    <div className="flex-1 flex flex-col min-h-0">
                      <div className="p-2 space-y-2 border-b-2 border-foreground">
                        <Button size="sm" variant="outline" onClick={() => runEnhance("summarize")} disabled={aiLoading} className="w-full border-2 border-foreground justify-start"><Zap className="h-3.5 w-3.5 mr-2 text-yellow-500" /> Summarize</Button>
                        <Button size="sm" variant="outline" onClick={() => runEnhance("expand")} disabled={aiLoading} className="w-full border-2 border-foreground justify-start"><Zap className="h-3.5 w-3.5 mr-2 text-blue-500" /> Expand</Button>
                        <Button size="sm" variant="outline" onClick={() => runEnhance("improve")} disabled={aiLoading} className="w-full border-2 border-foreground justify-start"><Zap className="h-3.5 w-3.5 mr-2 text-green-500" /> Improve</Button>
                      </div>
                      <ScrollArea className="flex-1 p-2">
                        {chatMessages.map((m, i) => (
                          <div key={i} className={cn("mb-2 rounded-lg p-2 text-sm", m.role === "user" ? "bg-primary/10 ml-4" : "bg-secondary mr-4 border-2 border-border")}>
                            {m.content}
                          </div>
                        ))}
                        <div ref={chatEndRef} />
                      </ScrollArea>
                      <div className="p-2 border-t-2 border-foreground">
                        <div className="flex gap-2">
                          <Input value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyPress={(e) => e.key === "Enter" && sendChat()} placeholder="Ask AI…" className="border-2 border-foreground h-8 text-sm" />
                          <Button size="sm" onClick={sendChat} disabled={aiLoading || !chatInput.trim()} className="border-2 border-foreground h-8"><Send className="h-3.5 w-3.5" /></Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <div className="text-center">
                <FileText className="h-12 w-12 mx-auto mb-2 opacity-30" />
                <p>Select a note or create a new one</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
