"use client"

import { motion } from "framer-motion"
import { Star, Users, Award, TrendingUp, Quote, CheckCircle, Shield } from "lucide-react"
import { landingComponents } from "@/lib/material-design"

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
  { label: "Student Success Rate", value: "95%", icon: TrendingUp },
  { label: "Time Saved for Teachers", value: "12hrs/week", icon: Award },
  { label: "Grade Improvement", value: "2.3x", icon: Users },
  { label: "User Satisfaction", value: "4.9/5", icon: Star }
]

const trustBadges = [
  { icon: Shield, label: "FERPA Compliant" },
  { icon: Shield, label: "COPA Certified" },
  { icon: Shield, label: "GDPR Ready" },
  { icon: Shield, label: "SOC 2 Type II" }
]

export function SocialProof() {
  return (
    <section className="py-20 bg-surface-1">
      <div className="container mx-auto px-4">
        {/* Section header - Material Design */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-medium mb-4 text-foreground">
            Trusted by 10,000+ Educators & Students
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            See how Anux Classroom is revolutionizing education with AI-powered insights and personalized learning
          </p>
        </motion.div>

        {/* Stats grid - Material Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16"
        >
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
              className={landingComponents.statCard}
            >
              <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center mx-auto mb-4">
                <stat.icon className="w-6 h-6 text-primary" />
              </div>
              <div className="text-2xl md:text-3xl font-medium text-primary mb-1">{stat.value}</div>
              <div className="text-sm font-medium text-muted-foreground">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* Testimonials - Material Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16"
        >
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
              className={landingComponents.testimonialCard + " hover:shadow-[0px_1px_2px_0px_rgba(60,64,67,0.08),0px_2px_6px_2px_rgba(60,64,67,0.04)] transition-shadow duration-200"}
            >
              {/* Rating stars */}
              <div className="flex items-center gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-warning text-warning" />
                ))}
              </div>
              
              {/* Quote icon */}
              <Quote className="w-6 h-6 text-primary/20 mb-3" />
              
              {/* Testimonial content */}
              <p className="text-muted-foreground mb-6 leading-relaxed">
                "{testimonial.content}"
              </p>
              
              {/* Author info */}
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                  <span className="text-white font-medium text-sm">{testimonial.avatar}</span>
                </div>
                <div>
                  <div className="font-medium text-foreground">{testimonial.name}</div>
                  <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Trust badges - Material Design */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="rounded-2xl bg-white shadow-[0px_1px_2px_0px_rgba(60,64,67,0.08),0px_1px_3px_1px_rgba(60,64,67,0.04)] p-8"
        >
          <div className="text-center mb-8">
            <h3 className="text-2xl font-medium mb-2 text-foreground">Why Schools Choose Anux</h3>
            <p className="text-muted-foreground">Industry-leading security and compliance</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {trustBadges.map((badge, index) => (
              <div key={index} className="text-center">
                <div className="w-14 h-14 rounded-full bg-surface-2 flex items-center justify-center mx-auto mb-3 shadow-sm">
                  <badge.icon className="w-7 h-7 text-success" />
                </div>
                <div className="font-medium text-sm text-foreground">{badge.label}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
