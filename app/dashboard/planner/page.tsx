import { Calendar, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function PlannerPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black">Study Planner</h2>
          <p className="text-muted-foreground">Organize your study schedule and track progress</p>
        </div>
        <Button className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all">
          <Plus className="mr-2 h-4 w-4" />
          Add Task
        </Button>
      </div>

      <div className="border-4 border-foreground bg-background p-12 shadow-[6px_6px_0px_0px_#0a0a0a]">
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-20 w-20 items-center justify-center border-4 border-foreground bg-secondary">
            <Calendar className="h-10 w-10 text-muted-foreground" />
          </div>
          <h3 className="mb-2 text-xl font-bold">No study tasks yet</h3>
          <p className="mb-6 max-w-sm text-muted-foreground">
            Start planning your study sessions to stay organized and achieve your learning goals.
          </p>
          <Button className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all">
            <Plus className="mr-2 h-4 w-4" />
            Create your first task
          </Button>
        </div>
      </div>
    </div>
  )
}
