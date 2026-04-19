"use client"

import { motion } from "framer-motion"
import { Star, Users, Award, TrendingUp, Quote, CheckCircle } from "lucide-react"

// Exact neobrutalist design constants from existing codebase
const neo = "border-[3px] border-foreground bg-background shadow-[4px_4px_0px_0px_#000000]"
const neoCard = "border-[3px] border-foreground bg-background shadow-[6px_6px_0px_0px_#000000]"

const testimonials = [
  {
    id: 1,
    name: "Sarah Johnson",
    role: "High School Teacher",
    content: "Anux Classroom transformed my teaching. The AI insights help me identify struggling students before they fall behind. It's like having a teaching assistant that never sleeps.",
    rating: 5,
    avatar: "SJ"
  },
  {
    id: 2,
    name: "Michael Chen",
    role: "College Student",
    content: "The personalized learning paths and AI tutor helped me improve my grades from C's to A's in just one semester. The recommendations are incredibly accurate.",
    rating: 5,
    avatar: "MC"
  },
  {
    id: 3,
    name: "Dr. Emily Rodriguez",
    role: "University Professor",
    content: "Finally, a platform that understands modern education needs. The AI assignment creator saves me hours every week, and students love the interactive features.",
    rating: 5,
    avatar: "ER"
  }
]

const stats = [
  { label: "Student Success Rate", value: "95%", icon: TrendingUp, color: "text-green-600" },
  { label: "Time Saved for Teachers", value: "12hrs/week", icon: Award, color: "text-blue-600" },
  { label: "Grade Improvement", value: "2.3x", icon: Users, color: "text-purple-600" },
  { label: "User Satisfaction", value: "4.9/5", icon: Star, color: "text-orange-600" }
]

export function SocialProof() {
  return (
    <section className="py-20 bg-gradient-to-b from-background to-secondary/20">
      <div className="container mx-auto px-4">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-black mb-4">Trusted by 10,000+ Educators & Students</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            See how Anux Classroom is revolutionizing education with AI-powered insights and personalized learning
          </p>
        </motion.div>

        {/* Stats grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16"
        >
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
              className={neoCard + " p-6 text-center"}
            >
              <div className={`w-12 h-12 border-4 border-foreground bg-white rounded-full flex items-center justify-center mx-auto mb-4`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div className="text-3xl font-black mb-2">{stat.value}</div>
              <div className="text-sm font-medium text-muted-foreground">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* Testimonials */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16"
        >
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
              className={neoCard + " p-6 group hover:shadow-[8px_8px_0px_0px_#000000] transition-all"}
            >
              <div className="flex items-center gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              
              <Quote className="w-8 h-8 text-primary/20 mb-4" />
              
              <p className="text-muted-foreground mb-6 italic">
                "{testimonial.content}"
              </p>
              
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 border-4 border-foreground bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-sm">{testimonial.avatar}</span>
                </div>
                <div>
                  <div className="font-black">{testimonial.name}</div>
                  <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Trust badges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className={neoCard + " p-8"}
        >
          <div className="text-center mb-6">
            <h3 className="text-2xl font-black mb-2">Why Schools Choose Anux</h3>
            <p className="text-muted-foreground">Industry-leading security and compliance</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-foreground bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <div className="font-bold text-sm">FERPA Compliant</div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-foreground bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <CheckCircle className="w-8 h-8 text-blue-600" />
              </div>
              <div className="font-bold text-sm">COPA Certified</div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-foreground bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <CheckCircle className="w-8 h-8 text-purple-600" />
              </div>
              <div className="font-bold text-sm">GDPR Ready</div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-foreground bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <CheckCircle className="w-8 h-8 text-orange-600" />
              </div>
              <div className="font-bold text-sm">SOC 2 Type II</div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
