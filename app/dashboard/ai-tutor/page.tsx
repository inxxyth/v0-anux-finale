import { Brain, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function AITutorPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black">AI Tutor</h2>
        <p className="text-muted-foreground">Your personal AI-powered learning assistant</p>
      </div>

      <div className="border-4 border-foreground bg-background p-12 shadow-[6px_6px_0px_0px_#0a0a0a]">
        <div className="flex flex-col items-center text-center">
          <div className="relative mb-4">
            <div className="flex h-24 w-24 items-center justify-center border-4 border-foreground bg-primary shadow-[4px_4px_0px_0px_#0a0a0a]">
              <Brain className="h-12 w-12 text-white" />
            </div>
            <div className="absolute -right-2 -top-2 border-4 border-foreground bg-accent px-2 py-1 shadow-[2px_2px_0px_0px_#0a0a0a]">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
          </div>
          <h3 className="mb-2 text-2xl font-black">Coming Soon</h3>
          <p className="mb-6 max-w-md text-muted-foreground">
            Our AI Tutor is being trained to provide personalized learning assistance. Get notified when it&apos;s
            ready!
          </p>
          <Button
            variant="outline"
            className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all bg-transparent"
          >
            Notify me when available
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { title: "24/7 Availability", desc: "Get help anytime, anywhere" },
          { title: "Personalized Learning", desc: "Adapts to your learning style" },
          { title: "Instant Answers", desc: "Quick explanations and examples" },
        ].map((feature) => (
          <div
            key={feature.title}
            className="border-4 border-foreground bg-secondary p-4 shadow-[4px_4px_0px_0px_#0a0a0a]"
          >
            <h4 className="font-bold">{feature.title}</h4>
            <p className="text-sm text-muted-foreground">{feature.desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
