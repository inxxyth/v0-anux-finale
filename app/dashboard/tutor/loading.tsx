import { Brain } from "lucide-react"

export default function TutorLoading() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-64 animate-pulse border-2 border-foreground bg-muted shadow-[4px_4px_0_0_#0a0a0a]" />
      <div className="h-4 w-96 max-w-full animate-pulse border-2 border-foreground/40 bg-muted/60" />

      <div className="flex flex-col gap-4 lg:flex-row">
        <div className="w-full space-y-3 border-[3px] border-foreground bg-background p-4 shadow-[6px_6px_0_0_#0a0a0a] lg:max-w-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center border-2 border-foreground bg-primary/40">
              <Brain className="h-5 w-5 text-foreground" />
            </div>
            <div className="flex-1 space-y-2">
              <div className="h-3 w-24 animate-pulse bg-muted" />
              <div className="h-2 w-16 animate-pulse bg-muted/70" />
            </div>
          </div>
          <div className="h-4 w-full animate-pulse bg-muted" />
          <div className="h-16 w-full animate-pulse border-2 border-foreground/30 bg-secondary" />
          <p className="text-center text-sm font-black">Consulting Intelligence Brain…</p>
        </div>

        <div className="min-h-[70vh] flex-1 border-[3px] border-foreground bg-background shadow-[6px_6px_0_0_#0a0a0a]">
          <div className="h-14 animate-pulse border-b-[3px] border-foreground bg-muted/40" />
          <div className="space-y-3 p-4">
            <div className="h-20 w-3/4 animate-pulse border-2 border-foreground/30 bg-secondary" />
            <div className="ml-auto h-16 w-2/3 animate-pulse border-2 border-foreground/30 bg-primary/20" />
            <div className="h-24 w-4/5 animate-pulse border-2 border-foreground/30 bg-secondary" />
          </div>
        </div>
      </div>
    </div>
  )
}
