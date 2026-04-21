import { NotesWorkspace } from "@/components/notes/notes-workspace"
import { materialTypography } from "@/lib/material-design"

export default function NotesPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className={materialTypography.headlineLarge}>Notes</h1>
        <p className={materialTypography.bodyMedium + " text-muted-foreground"}>
          Folders, tags, and a syllabus-style editor with AI shortcuts.
        </p>
      </div>
      <NotesWorkspace />
    </div>
  )
}
