"use client"

import { motion, useInView } from "framer-motion"
import { useRef, useEffect, useState } from "react"
import { Star, Users, Award, TrendingUp, Quote, CheckCircle, Shield, ArrowRight } from "lucide-react"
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
    <section className="py-20 bg-surface-1 relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_2px_2px,rgba(39,99,229,0.08)_1px,transparent_0)] bg-[size:32px_32px]" />
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Section header - Enhanced */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-primary-100 px-4 py-2 text-sm font-medium text-primary-700 mb-6">
            <Star className="w-4 h-4" />
            <span>TRUSTED BY EDUCATORS WORLDWIDE</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-medium mb-4 text-foreground">
            Join 10,000+ Educators & Students
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            See how Anux Classroom is revolutionizing education with AI-powered insights and personalized learning
          </p>
        </motion.div>

        {/* Stats grid - Animated counters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          viewport={{ once: true }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16"
        >
          {stats.map((stat, index) => (
            <AnimatedStatCard key={stat.label} stat={stat} index={index} />
          ))}
        </motion.div>

        {/* Testimonials - Enhanced cards with hover effects */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16"
        >
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -8 }}
              transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
              viewport={{ once: true }}
              className={landingComponents.testimonialCard + " group relative overflow-hidden"}
            >
              {/* Hover background pattern */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_2px_2px,rgba(39,99,229,0.05)_1px,transparent_0)] bg-[size:16px_16px] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              
              <div className="relative z-10">
                {/* Rating stars with animation */}
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      transition={{ delay: 0.5 + index * 0.1 + i * 0.05, type: "spring" }}
                    >
                      <Star className="w-4 h-4 fill-warning text-warning" />
                    </motion.div>
                  ))}
                </div>
                
                {/* Quote icon with pulse */}
                <motion.div
                  animate={{ opacity: [0.2, 0.4, 0.2] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  <Quote className="w-6 h-6 text-primary/20 mb-3" />
                </motion.div>
                
                {/* Testimonial content */}
                <p className="text-muted-foreground mb-6 leading-relaxed group-hover:text-foreground transition-colors duration-300">
                  "{testimonial.content}"
                </p>
                
                {/* Author info */}
                <div className="flex items-center gap-3">
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    className="w-12 h-12 rounded-full bg-primary flex items-center justify-center shadow-md"
                  >
                    <span className="text-white font-medium text-sm">{testimonial.avatar}</span>
                  </motion.div>
                  <div>
                    <div className="font-medium text-foreground">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                  </div>
                </div>
              </div>
              
              {/* Hover arrow indicator */}
              <div className="absolute bottom-4 right-4 w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:bg-primary">
                <ArrowRight className="w-4 h-4 text-primary group-hover:text-white transition-colors duration-300" />
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Trust badges - Enhanced with hover effects */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          viewport={{ once: true }}
          className="rounded-2xl bg-white shadow-[0px_4px_6px_0px_rgba(60,64,67,0.08),0px_8px_12px_6px_rgba(60,64,67,0.04)] p-8 relative overflow-hidden"
        >
          {/* Decorative background */}
          <div className="absolute top-0 left-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl" />
          
          <div className="relative z-10">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-medium mb-2 text-foreground">Why Schools Choose Anux</h3>
              <p className="text-muted-foreground">Industry-leading security and compliance</p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {trustBadges.map((badge, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  whileHover={{ y: -4, scale: 1.05 }}
                  transition={{ duration: 0.4, delay: 0.6 + index * 0.1 }}
                  viewport={{ once: true }}
                  className="text-center"
                >
                  <div className="w-14 h-14 rounded-full bg-surface-2 flex items-center justify-center mx-auto mb-3 shadow-md group-hover:shadow-lg transition-shadow duration-300">
                    <badge.icon className="w-7 h-7 text-success" />
                  </div>
                  <div className="font-medium text-sm text-foreground">{badge.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

// Animated stat card component
function AnimatedStatCard({ stat, index }: { stat: typeof stats[0]; index: number }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true })
  const [count, setCount] = useState(0)
  
  useEffect(() => {
    if (isInView) {
      // Simple counter animation for numbers
      const target = parseInt(stat.value.replace(/[^0-9]/g, '')) || 0
      const duration = 2000
      const steps = 60
      const increment = target / steps
      let current = 0
      
      const timer = setInterval(() => {
        current += increment
        if (current >= target) {
          setCount(target)
          clearInterval(timer)
        } else {
          setCount(Math.floor(current))
        }
      }, duration / steps)
      
      return () => clearInterval(timer)
    }
  }, [isInView, stat.value])
  
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
      viewport={{ once: true }}
      className={landingComponents.statCard + " group"}
    >
      <motion.div
        whileHover={{ rotate: 360 }}
        transition={{ duration: 0.6 }}
        className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center mx-auto mb-4"
      >
        <stat.icon className="w-6 h-6 text-primary" />
      </motion.div>
      <div className="text-2xl md:text-3xl font-medium text-primary mb-1">
        {stat.value.includes('%') ? `${count}%` : stat.value.includes('x') ? `${(count / 10).toFixed(1)}x` : stat.value}
      </div>
      <div className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors duration-300">{stat.label}</div>
    </motion.div>
  )
}
