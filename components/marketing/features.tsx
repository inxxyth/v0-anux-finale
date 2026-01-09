"use client"

import { motion } from "framer-motion"
import { Brain, BookOpen, Calendar, FileText, Users, Zap } from "lucide-react"

const features = [
  {
    icon: Brain,
    title: "AI Tutor",
    description: "Get personalized help 24/7 from our intelligent AI tutor that adapts to your learning style.",
    color: "bg-primary",
    coming: true,
  },
  {
    icon: BookOpen,
    title: "Smart Classes",
    description: "Join or create interactive classes with rich content, assignments, and real-time collaboration.",
    color: "bg-accent",
  },
  {
    icon: Calendar,
    title: "Study Planner",
    description: "AI-generated study schedules that optimize your time and keep you on track for success.",
    color: "bg-primary",
  },
  {
    icon: FileText,
    title: "Notes & Quizzes",
    description: "Create, organize, and share notes. Generate quizzes automatically from your content.",
    color: "bg-accent",
    coming: true,
  },
  {
    icon: Users,
    title: "Collaboration",
    description: "Work together with classmates on projects, share resources, and learn as a team.",
    color: "bg-primary",
  },
  {
    icon: Zap,
    title: "Progress Tracking",
    description: "Visual insights into your learning journey with detailed analytics and achievements.",
    color: "bg-accent",
  },
]

export function Features() {
  return (
    <section id="features" className="border-b-4 border-foreground bg-secondary py-20 md:py-32">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16 text-center"
        >
          <h2 className="mb-4 text-3xl font-black md:text-5xl">Everything You Need to Excel</h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Powerful tools designed to make learning more effective, engaging, and enjoyable.
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group relative border-4 border-foreground bg-background p-6 shadow-[6px_6px_0px_0px_#0a0a0a] transition-all hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[3px_3px_0px_0px_#0a0a0a]"
            >
              {feature.coming && (
                <div className="absolute -right-2 -top-2 border-2 border-foreground bg-primary px-2 py-0.5 text-xs font-bold text-white">
                  SOON
                </div>
              )}
              <div
                className={`mb-4 inline-flex h-14 w-14 items-center justify-center border-4 border-foreground ${feature.color} shadow-[4px_4px_0px_0px_#0a0a0a]`}
              >
                <feature.icon className="h-7 w-7 text-white" />
              </div>
              <h3 className="mb-2 text-xl font-bold">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
