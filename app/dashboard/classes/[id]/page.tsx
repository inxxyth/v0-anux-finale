"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import {
  ArrowLeft,
  Send,
  Plus,
  FileText,
  Video,
  LinkIcon,
  File,
  Users,
  MessageSquare,
  Sparkles,
  Upload,
  X,
  MoreVertical,
  Trash2,
  Bot,
  UserIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

type Class = {
  id: string
  name: string
  description: string | null
  subject: string | null
  color: string
}

type Material = {
  id: string
  title: string
  description: string | null
  file_type: string
  file_url: string | null
  youtube_url: string | null
  content: string | null
  created_at: string
}

type Post = {
  id: string
  content: string
  post_type: string
  created_at: string
  author_id: string
}

type ChatMessage = {
  id: string
  role: string
  content: string
  is_ai_response: boolean
  created_at: string
}

type Member = {
  id: string
  user_id: string
  role: string
  joined_at: string
  profile?: { full_name: string; email: string }
}

export default function ClassDetailPage() {
  const params = useParams()
  const router = useRouter()
  const classId = params.id as string
  const chatEndRef = useRef<HTMLDivElement>(null)

  const [classData, setClassData] = useState<Class | null>(null)
  const [materials, setMaterials] = useState<Material[]>([])
  const [posts, setPosts] = useState<Post[]>([])
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [members, setMembers] = useState<Member[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("stream")

  const [showMaterialModal, setShowMaterialModal] = useState(false)
  const [materialForm, setMaterialForm] = useState({
    title: "",
    description: "",
    file_type: "text",
    content: "",
    youtube_url: "",
  })

  const [newPost, setNewPost] = useState("")
  const [chatInput, setChatInput] = useState("")
  const [isAiTyping, setIsAiTyping] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (classId) fetchClassData()
  }, [classId])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [chatMessages])

  const fetchClassData = async () => {
    const supabase = createClient()

    const [classResult, materialsResult, postsResult, chatResult, membersResult] = await Promise.all([
      supabase.from("classes").select("*").eq("id", classId).single(),
      supabase.from("class_materials").select("*").eq("class_id", classId).order("created_at", { ascending: false }),
      supabase.from("class_posts").select("*").eq("class_id", classId).order("created_at", { ascending: false }),
      supabase.from("class_chat_messages").select("*").eq("class_id", classId).order("created_at", { ascending: true }),
      supabase.from("class_members").select("*, profile:profiles(full_name, email)").eq("class_id", classId),
    ])

    setClassData(classResult.data)
    setMaterials(materialsResult.data || [])
    setPosts(postsResult.data || [])
    setChatMessages(chatResult.data || [])
    setMembers(membersResult.data || [])
    setIsLoading(false)
  }

  const handleAddMaterial = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from("class_materials").insert({
      class_id: classId,
      uploaded_by: user.id,
      title: materialForm.title,
      description: materialForm.description,
      file_type: materialForm.file_type,
      content: materialForm.content,
      youtube_url: materialForm.youtube_url,
      is_indexed: true,
    })

    setShowMaterialModal(false)
    setMaterialForm({
      title: "",
      description: "",
      file_type: "text",
      content: "",
      youtube_url: "",
    })
    setIsSaving(false)
    fetchClassData()
  }

  const handleDeleteMaterial = async (id: string) => {
    if (!confirm("Delete this material?")) return
    const supabase = createClient()
    await supabase.from("class_materials").delete().eq("id", id)
    fetchClassData()
  }

  const handlePost = async () => {
    if (!newPost.trim()) return

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from("class_posts").insert({
      class_id: classId,
      author_id: user.id,
      content: newPost,
      post_type: "announcement",
    })

    setNewPost("")
    fetchClassData()
  }

  const handleSendChat = async () => {
    if (!chatInput.trim()) return

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const userMessage = chatInput
    setChatInput("")

    await supabase.from("class_chat_messages").insert({
      class_id: classId,
      user_id: user.id,
      role: "user",
      content: userMessage,
      is_ai_response: false,
    })

    setChatMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        role: "user",
        content: userMessage,
        is_ai_response: false,
        created_at: new Date().toISOString(),
      },
    ])

    setIsAiTyping(true)

    try {
      const response = await fetch("/api/class-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage,
          classId,
          materials: materials.map((m) => ({
            title: m.title,
            content: m.content,
            type: m.file_type,
          })),
        }),
      })

      const data = await response.json()

      await supabase.from("class_chat_messages").insert({
        class_id: classId,
        user_id: user.id,
        role: "assistant",
        content: data.response,
        is_ai_response: true,
      })

      setChatMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.response,
          is_ai_response: true,
          created_at: new Date().toISOString(),
        },
      ])
    } catch (error) {
      setChatMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: "I apologize, but I'm having trouble connecting right now. Please try again in a moment.",
          is_ai_response: true,
          created_at: new Date().toISOString(),
        },
      ])
    }

    setIsAiTyping(false)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin border-4 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  if (!classData) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Class not found</p>
        <Button onClick={() => router.push("/dashboard/classes")} variant="outline" className="mt-4">
          Back to Classes
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="icon"
          onClick={() => router.push("/dashboard/classes")}
          className="border-4 border-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div
          className="h-12 w-12 border-4 border-foreground flex items-center justify-center shadow-[4px_4px_0px_0px_#0a0a0a]"
          style={{ backgroundColor: classData.color }}
        >
          <FileText className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-black">{classData.name}</h1>
          {classData.subject && <p className="text-sm text-muted-foreground">{classData.subject}</p>}
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="border-4 border-foreground bg-background p-1 h-auto gap-1">
          <TabsTrigger
            value="stream"
            className="border-2 border-transparent data-[state=active]:border-foreground data-[state=active]:bg-primary data-[state=active]:text-white font-bold"
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            Stream
          </TabsTrigger>
          <TabsTrigger
            value="materials"
            className="border-2 border-transparent data-[state=active]:border-foreground data-[state=active]:bg-primary data-[state=active]:text-white font-bold"
          >
            <FileText className="h-4 w-4 mr-2" />
            Materials
          </TabsTrigger>
          <TabsTrigger
            value="people"
            className="border-2 border-transparent data-[state=active]:border-foreground data-[state=active]:bg-primary data-[state=active]:text-white font-bold"
          >
            <Users className="h-4 w-4 mr-2" />
            People
          </TabsTrigger>
          <TabsTrigger
            value="collaboration"
            className="border-2 border-transparent data-[state=active]:border-foreground data-[state=active]:bg-primary data-[state=active]:text-white font-bold"
          >
            <Sparkles className="h-4 w-4 mr-2" />
            AI Collaboration
          </TabsTrigger>
        </TabsList>

        <TabsContent value="stream" className="space-y-4 mt-4">
          <div className="border-4 border-foreground bg-background p-4 shadow-[4px_4px_0px_0px_#0a0a0a]">
            <Textarea
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              placeholder="Share something with your class..."
              className="border-4 border-foreground min-h-[100px] mb-3"
            />
            <div className="flex justify-end">
              <Button
                onClick={handlePost}
                disabled={!newPost.trim()}
                className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a]"
              >
                Post
              </Button>
            </div>
          </div>

          {posts.length === 0 ? (
            <div className="border-4 border-dashed border-foreground/30 p-8 text-center">
              <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No posts yet. Share an announcement!</p>
            </div>
          ) : (
            posts.map((post) => (
              <div
                key={post.id}
                className="border-4 border-foreground bg-background p-4 shadow-[4px_4px_0px_0px_#0a0a0a]"
              >
                <p className="whitespace-pre-wrap">{post.content}</p>
                <p className="text-xs text-muted-foreground mt-2">{new Date(post.created_at).toLocaleDateString()}</p>
              </div>
            ))
          )}
        </TabsContent>

        <TabsContent value="materials" className="space-y-4 mt-4">
          <div className="flex justify-end">
            <Button
              onClick={() => setShowMaterialModal(true)}
              className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a]"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Material
            </Button>
          </div>

          {materials.length === 0 ? (
            <div className="border-4 border-dashed border-foreground/30 p-8 text-center">
              <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No materials yet. Add PDFs, text, or YouTube links.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {materials.map((material) => (
                <div
                  key={material.id}
                  className="border-4 border-foreground bg-background p-4 shadow-[4px_4px_0px_0px_#0a0a0a]"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 border-4 border-foreground bg-primary/10 flex items-center justify-center">
                        {material.file_type === "youtube" ? (
                          <Video className="h-5 w-5 text-primary" />
                        ) : material.file_type === "pdf" ? (
                          <File className="h-5 w-5 text-primary" />
                        ) : material.file_type === "link" ? (
                          <LinkIcon className="h-5 w-5 text-primary" />
                        ) : (
                          <FileText className="h-5 w-5 text-primary" />
                        )}
                      </div>
                      <div>
                        <h4 className="font-bold">{material.title}</h4>
                        <p className="text-xs text-muted-foreground capitalize">{material.file_type}</p>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger className="p-1 hover:bg-secondary">
                        <MoreVertical className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="border-4 border-foreground">
                        <DropdownMenuItem
                          onClick={() => handleDeleteMaterial(material.id)}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  {material.description && (
                    <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{material.description}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="people" className="space-y-4 mt-4">
          <div className="border-4 border-foreground bg-background p-4 shadow-[4px_4px_0px_0px_#0a0a0a]">
            <h3 className="font-bold mb-4">Educators</h3>
            {members
              .filter((m) => m.role === "educator")
              .map((member) => (
                <div
                  key={member.id}
                  className="flex items-center gap-3 py-2 border-b border-foreground/20 last:border-0"
                >
                  <div className="h-10 w-10 border-4 border-foreground bg-primary flex items-center justify-center">
                    <UserIcon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="font-bold">{member.profile?.full_name || "Educator"}</p>
                    <p className="text-sm text-muted-foreground">{member.profile?.email}</p>
                  </div>
                </div>
              ))}
          </div>

          <div className="border-4 border-foreground bg-background p-4 shadow-[4px_4px_0px_0px_#0a0a0a]">
            <h3 className="font-bold mb-4">Students</h3>
            {members.filter((m) => m.role === "student").length === 0 ? (
              <p className="text-muted-foreground text-sm">No students enrolled yet.</p>
            ) : (
              members
                .filter((m) => m.role === "student")
                .map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center gap-3 py-2 border-b border-foreground/20 last:border-0"
                  >
                    <div className="h-10 w-10 border-4 border-foreground bg-secondary flex items-center justify-center">
                      <UserIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-bold">{member.profile?.full_name || "Student"}</p>
                      <p className="text-sm text-muted-foreground">{member.profile?.email}</p>
                    </div>
                  </div>
                ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="collaboration" className="mt-4">
          <div className="border-4 border-foreground bg-background shadow-[4px_4px_0px_0px_#0a0a0a] h-[600px] flex flex-col">
            <div className="border-b-4 border-foreground p-4 flex items-center gap-3">
              <div className="h-10 w-10 border-4 border-foreground bg-primary flex items-center justify-center">
                <Bot className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold">AI Class Assistant</h3>
                <p className="text-xs text-muted-foreground">Ask questions about class materials</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {chatMessages.length === 0 ? (
                <div className="text-center py-8">
                  <Sparkles className="h-12 w-12 mx-auto text-primary/50 mb-3" />
                  <p className="text-muted-foreground">Ask the AI anything about your class materials!</p>
                </div>
              ) : (
                chatMessages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[80%] border-4 border-foreground p-3 ${
                        msg.role === "user" ? "bg-primary text-white" : "bg-secondary"
                      }`}
                    >
                      {msg.is_ai_response && (
                        <p className="text-xs font-bold mb-1 flex items-center gap-1">
                          <Bot className="h-3 w-3" />
                          AI Assistant
                        </p>
                      )}
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </div>
                ))
              )}
              {isAiTyping && (
                <div className="flex justify-start">
                  <div className="border-4 border-foreground bg-secondary p-3">
                    <div className="flex gap-1">
                      <span className="h-2 w-2 bg-foreground rounded-full animate-bounce" />
                      <span className="h-2 w-2 bg-foreground rounded-full animate-bounce delay-100" />
                      <span className="h-2 w-2 bg-foreground rounded-full animate-bounce delay-200" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="border-t-4 border-foreground p-4">
              <div className="flex gap-2">
                <Input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendChat()}
                  placeholder="Ask about class materials..."
                  className="border-4 border-foreground h-12"
                />
                <Button
                  onClick={handleSendChat}
                  disabled={!chatInput.trim() || isAiTyping}
                  className="border-4 border-foreground h-12 px-6 font-bold shadow-[4px_4px_0px_0px_#0a0a0a]"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {showMaterialModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg border-4 border-foreground bg-background shadow-[8px_8px_0px_0px_#0a0a0a]">
            <div className="flex items-center justify-between border-b-4 border-foreground p-4">
              <h3 className="text-xl font-black">Add Material</h3>
              <button
                onClick={() => setShowMaterialModal(false)}
                className="p-2 hover:bg-secondary border-2 border-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddMaterial} className="p-6 space-y-4">
              <div className="space-y-2">
                <Label className="font-bold">Title *</Label>
                <Input
                  value={materialForm.title}
                  onChange={(e) => setMaterialForm({ ...materialForm, title: e.target.value })}
                  required
                  className="h-12 border-4 border-foreground"
                  placeholder="Chapter 1 Notes"
                />
              </div>
              <div className="space-y-2">
                <Label className="font-bold">Type</Label>
                <Select
                  value={materialForm.file_type}
                  onValueChange={(v) => setMaterialForm({ ...materialForm, file_type: v })}
                >
                  <SelectTrigger className="h-12 border-4 border-foreground">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-4 border-foreground">
                    <SelectItem value="text">Text/Notes</SelectItem>
                    <SelectItem value="youtube">YouTube Link</SelectItem>
                    <SelectItem value="pdf">PDF</SelectItem>
                    <SelectItem value="link">External Link</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {materialForm.file_type === "youtube" ? (
                <div className="space-y-2">
                  <Label className="font-bold">YouTube URL</Label>
                  <Input
                    value={materialForm.youtube_url}
                    onChange={(e) =>
                      setMaterialForm({
                        ...materialForm,
                        youtube_url: e.target.value,
                      })
                    }
                    className="h-12 border-4 border-foreground"
                    placeholder="https://youtube.com/watch?v=..."
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <Label className="font-bold">Content</Label>
                  <Textarea
                    value={materialForm.content}
                    onChange={(e) =>
                      setMaterialForm({
                        ...materialForm,
                        content: e.target.value,
                      })
                    }
                    className="border-4 border-foreground min-h-[150px]"
                    placeholder="Paste your notes or content here..."
                  />
                </div>
              )}
              <div className="space-y-2">
                <Label className="font-bold">Description</Label>
                <Input
                  value={materialForm.description}
                  onChange={(e) =>
                    setMaterialForm({
                      ...materialForm,
                      description: e.target.value,
                    })
                  }
                  className="h-12 border-4 border-foreground"
                  placeholder="Brief description..."
                />
              </div>
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowMaterialModal(false)}
                  className="flex-1 h-12 border-4 border-foreground font-bold"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 h-12 border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a]"
                >
                  {isSaving ? "Adding..." : "Add Material"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
