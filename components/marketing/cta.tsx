"use client"

import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

export function CTA() {
  return (
    <section className="border-b-4 border-foreground bg-primary py-20 md:py-32">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto max-w-3xl text-center"
        >
          <h2 className="mb-4 text-3xl font-black text-white md:text-5xl">Ready to Transform Your Learning?</h2>
          <p className="mb-8 text-lg text-white/90">
            Join thousands of students and educators who are already using Anux Learning to achieve their goals.
          </p>
          <Button
            size="lg"
            variant="secondary"
            asChild
            className="h-14 px-8 text-lg font-bold border-4 border-foreground bg-white text-foreground shadow-[6px_6px_0px_0px_#0a0a0a] hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[3px_3px_0px_0px_#0a0a0a] transition-all hover:bg-white hover:text-foreground"
          >
            <Link href="/auth/signup">
              Get Started Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  )
}
