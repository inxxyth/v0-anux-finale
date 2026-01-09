"use client"

import { motion } from "framer-motion"

const testimonials = [
  {
    quote:
      "Anux Learning completely transformed how I study. The AI tutor is like having a personal teacher available 24/7.",
    author: "Sarah M.",
    role: "Medical Student",
    avatar: "/portrait-of-young-woman-smiling-professional.jpg",
  },
  {
    quote: "As an educator, this platform has made it so much easier to manage my classes and track student progress.",
    author: "Prof. James K.",
    role: "University Professor",
    avatar: "/portrait-of-middle-aged-man-with-glasses-professio.jpg",
  },
  {
    quote: "The study planner helped me ace my exams. I went from barely passing to top of my class in one semester!",
    author: "Alex T.",
    role: "Computer Science Student",
    avatar: "/portrait-of-young-person-casual-friendly.jpg",
  },
]

export function Testimonials() {
  return (
    <section id="testimonials" className="border-b-4 border-foreground bg-secondary py-20 md:py-32">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16 text-center"
        >
          <h2 className="mb-4 text-3xl font-black md:text-5xl">Loved by Learners Everywhere</h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Join thousands of students and educators who are already transforming their learning experience.
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.author}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="border-4 border-foreground bg-background p-6 shadow-[6px_6px_0px_0px_#0a0a0a]"
            >
              <p className="mb-6 text-lg leading-relaxed">&quot;{testimonial.quote}&quot;</p>
              <div className="flex items-center gap-4">
                <img
                  src={testimonial.avatar || "/placeholder.svg"}
                  alt={testimonial.author}
                  className="h-14 w-14 border-4 border-foreground object-cover"
                />
                <div>
                  <p className="font-bold">{testimonial.author}</p>
                  <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
