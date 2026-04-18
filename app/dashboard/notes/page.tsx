import { NotesWorkspace } from "@/components/notes/notes-workspace"

export default function NotesPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-black">Notes</h1>
        <p className="text-sm font-medium text-muted-foreground">
          Folders, tags, and a syllabus-style editor with AI shortcuts.
        </p>
      </div>
      <NotesWorkspace />
    </div>
  )
}
