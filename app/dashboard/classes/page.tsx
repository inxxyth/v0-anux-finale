'use client'

import { useState } from "react"
import { BookOpen, Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

export default function ClassesPage() {
  const router = useRouter()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    subject: "",
  })
  const [isLoading, setIsLoading] = useState(false)
  const [classes, setClasses] = useState([])

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const supabase = createClient()

      // Get current user
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        alert("You must be logged in to create a class")
        return
      }

      // Create the class in Supabase
      const { data, error } = await supabase
        .from("user_classes")
        .insert([
          {
            user_id: user.id,
            name: formData.name,
            description: formData.description,
            subject: formData.subject,
            created_at: new Date().toISOString(),
          },
        ])
        .select()

      if (error) {
        alert(`Error creating class: ${error.message}`)
        return
      }

      // Reset form and close dialog
      setFormData({ name: "", description: "", subject: "" })
      setIsDialogOpen(false)

      // Show success message
      alert("✅ Class created successfully!")

      // Refresh the page to show the new class
      router.refresh()
    } catch (err) {
      console.error("Error:", err)
      alert("Something went wrong. Please try again.")
    } finally {
      setIsLoading(false)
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

      {/* Modal/Dialog */}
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
              {/* Class Name */}
              <div>
                <label className="block text-sm font-bold mb-2">Class Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Physics 101"
                  className="w-full border-2 border-foreground p-2 font-bold"
                  required
                />
              </div>

              {/* Subject */}
              <div>
                <label className="block text-sm font-bold mb-2">Subject</label>
                <input
                  type="text"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="e.g., Physics"
                  className="w-full border-2 border-foreground p-2 font-bold"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-bold mb-2">Description (Optional)</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="What's this class about?"
                  className="w-full border-2 border-foreground p-2 font-bold resize-none"
                  rows={3}
                />
              </div>

              {/* Buttons */}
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
                  disabled={isLoading}
                  className="flex-1 border-2 border-foreground bg-[#2563eb] text-white px-4 py-2 font-bold hover:bg-blue-700 disabled:opacity-50"
                >
                  {isLoading ? "Creating..." : "Create Class"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Empty State */}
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
    </div>
  )
}