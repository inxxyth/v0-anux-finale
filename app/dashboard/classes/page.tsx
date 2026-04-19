'use client'

import { useEffect, useState } from "react"
import { BookOpen, Plus, X, Loader } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

export default function ClassesPage() {
  const router = useRouter()
  const [classes, setClasses] = useState([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    subject: "",
  })

  // Fetch classes from Supabase
  const fetchClasses = async () => {
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) return

      const { data, error } = await supabase
        .from("user_classes")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Error fetching classes:", error)
        toast.error("Failed to load classes")
        return
      }

      setClasses(data || [])
    } catch (err) {
      console.error("Error:", err)
      toast.error("Something went wrong")
    } finally {
      setIsLoading(false)
    }
  }

  // Load classes on mount
  useEffect(() => {
    fetchClasses()
  }, [])

  // Handle class creation
  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsCreating(true)

    try {
      const supabase = createClient()

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        toast.error("You must be logged in")
        return
      }

      // Generate unique class code
      const classCode = Math.random().toString(36).substring(2, 8).toUpperCase()

      const { error } = await supabase.from("user_classes").insert([
        {
          user_id: user.id,
          name: formData.name,
          description: formData.description,
          subject: formData.subject,
          class_code: classCode,
          created_at: new Date().toISOString(),
        },
      ])

      if (error) {
        toast.error(`Error: ${error.message}`)
        return
      }

      // Success!
      toast.success("✅ Class created successfully!", {
        description: `Class code: ${classCode}`,
      })

      // Reset form
      setFormData({ name: "", description: "", subject: "" })
      setIsDialogOpen(false)

      // Refresh the classes list
      await fetchClasses()
      router.refresh()
    } catch (err) {
      console.error("Error:", err)
      toast.error("Something went wrong")
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black">Classes</h2>
          <p className="text-muted-foreground">Manage your classes and learning materials</p>
        </div>
        <button
          onClick={() => setIsDialogOpen(true)}
          className="border-4 border-foreground bg-[#2563eb] text-white px-4 py-2 font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all flex items-center gap-2"
        >
          <Plus className="h-5 w-5" />
          Create Class
        </button>
      </div>

      {/* Modal */}
      {isDialogOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-background border-4 border-foreground shadow-[6px_6px_0px_0px_#0a0a0a] p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-black">Create New Class</h3>
              <button
                onClick={() => setIsDialogOpen(false)}
                className="p-1 hover:bg-gray-200"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleCreateClass} className="space-y-4">
              <div>
                <label className="block text-sm font-bold mb-2">Class Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Physics 101"
                  className="w-full border-2 border-foreground p-2 font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold mb-2">Subject *</label>
                <input
                  type="text"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="e.g., Physics"
                  className="w-full border-2 border-foreground p-2 font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="What's this class about?"
                  className="w-full border-2 border-foreground p-2 font-bold resize-none"
                  rows={3}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsDialogOpen(false)}
                  className="flex-1 border-2 border-foreground px-4 py-2 font-bold hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="flex-1 border-2 border-foreground bg-[#2563eb] text-white px-4 py-2 font-bold hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isCreating ? (
                    <>
                      <Loader className="h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create Class"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Content */}
      {isLoading ? (
        <div className="border-4 border-foreground bg-background p-12 shadow-[6px_6px_0px_0px_#0a0a0a] flex items-center justify-center">
          <Loader className="h-8 w-8 animate-spin text-[#2563eb]" />
        </div>
      ) : classes.length === 0 ? (
        <div className="border-4 border-foreground bg-background p-12 shadow-[6px_6px_0px_0px_#0a0a0a]">
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 flex h-20 w-20 items-center justify-center border-4 border-foreground bg-secondary">
              <BookOpen className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="mb-2 text-xl font-bold">No classes yet</h3>
            <p className="mb-6 max-w-sm text-muted-foreground">
              Create your first class to start organizing your learning materials and assignments.
            </p>
            <button
              onClick={() => setIsDialogOpen(true)}
              className="border-4 border-foreground bg-[#2563eb] text-white px-6 py-2 font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all flex items-center gap-2"
            >
              <Plus className="h-5 w-5" />
              Create your first class
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          {classes.map((cls) => (
            <div
              key={cls.id}
              className="border-4 border-foreground bg-background shadow-[4px_4px_0px_0px_#0a0a0a] p-4 hover:shadow-[6px_6px_0px_0px_#0a0a0a] transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-black">{cls.name}</h3>
                  <p className="text-sm font-bold text-muted-foreground">{cls.subject}</p>
                  {cls.description && (
                    <p className="text-sm mt-2">{cls.description}</p>
                  )}
                  <div className="mt-3 inline-block px-3 py-1 border-2 border-foreground bg-blue-100 text-xs font-black">
                    Code: {cls.class_code}
                  </div>
                </div>
                <button className="px-3 py-1 border-2 border-foreground bg-secondary hover:bg-gray-100 font-bold text-sm">
                  Manage
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}