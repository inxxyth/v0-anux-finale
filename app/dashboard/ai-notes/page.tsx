import { AiNotesWorkspace } from "@/components/notes/ai-notes-workspace"
import { materialTypography } from "@/lib/material-design"

export default function AiNotesPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className={materialTypography.headlineLarge}>AI Notes Studio</h1>
        <p className={materialTypography.bodyMedium + " text-muted-foreground"}>
          Create, edit, and enhance your notes with the power of AI.
        </p>
      </div>
      <AiNotesWorkspace />
    </div>
  )
}
