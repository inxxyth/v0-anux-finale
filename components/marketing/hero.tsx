"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import { ArrowRight, Sparkles } from "lucide-react"

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b-4 border-foreground bg-background py-20 md:py-32">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#2563eb10_1px,transparent_1px),linear-gradient(to_bottom,#2563eb10_1px,transparent_1px)] bg-[size:24px_24px]" />

      <div className="container relative mx-auto px-4">
        <div className="mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6 inline-flex items-center gap-2 border-4 border-foreground bg-secondary px-4 py-2 shadow-[4px_4px_0px_0px_#0a0a0a]"
          >
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-bold">AI-Powered Learning Platform</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mb-6 text-4xl font-black leading-tight tracking-tight md:text-6xl lg:text-7xl"
          >
            Learn Smarter,
            <br />
            <span className="text-primary">Not Harder</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mx-auto mb-8 max-w-2xl text-lg text-muted-foreground md:text-xl"
          >
            Transform your education with AI-powered tutoring, smart study planning, and personalized learning tools
            designed for the modern student.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <Button
              size="lg"
              asChild
              className="h-14 px-8 text-lg font-bold border-4 border-foreground shadow-[6px_6px_0px_0px_#0a0a0a] hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[3px_3px_0px_0px_#0a0a0a] transition-all"
            >
              <Link href="/auth/signup">
                Start Learning Free
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="h-14 px-8 text-lg font-bold border-4 border-foreground shadow-[6px_6px_0px_0px_#0a0a0a] hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[3px_3px_0px_0px_#0a0a0a] transition-all bg-transparent"
            >
              <Link href="#features">See How It Works</Link>
            </Button>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="mx-auto mt-16 max-w-5xl"
        >
          <div className="relative border-4 border-foreground bg-white p-2 shadow-[8px_8px_0px_0px_#0a0a0a]">
            <img
              src="/modern-education-dashboard-with-ai-tutor-interface.jpg"
              alt="Anux Learning Dashboard Preview"
              className="w-full border-2 border-foreground"
            />
            <div className="absolute -right-4 -top-4 border-4 border-foreground bg-primary px-3 py-1 shadow-[4px_4px_0px_0px_#0a0a0a]">
              <span className="text-sm font-bold text-white">AI-Powered</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
