"use client"

import { motion } from "framer-motion"
import { Brain, Target, Users, Zap, Sparkles, BarChart3, BookOpen, Award, Check, ArrowRight } from "lucide-react"
import { landingComponents } from "@/lib/material-design"

const features = [
  {
    icon: Brain,
    title: "AI-Powered Tutoring",
    description: "24/7 intelligent tutoring that adapts to each student's learning style and pace",
    highlights: ["Personalized learning paths", "Instant homework help", "Concept mastery tracking"]
  },
  {
    icon: Target,
    title: "Smart Analytics",
    description: "Predictive insights that help teachers identify at-risk students and optimize teaching strategies",
    highlights: ["Real-time progress monitoring", "Performance predictions", "Intervention recommendations"]
  },
  {
    icon: BookOpen,
    title: "Intelligent Assignment Creation",
    description: "AI-generated assignments, quizzes, and projects tailored to your curriculum and student needs",
    highlights: ["Auto-generated rubrics", "Differentiation built-in", "Time-saving templates"]
  },
  {
    icon: Users,
    title: "Dual-Role Classroom",
    description: "Complete solution for both students and teachers with role-specific AI tools and insights",
    highlights: ["Student progress tracking", "Teacher analytics", "Seamless collaboration"]
  },
  {
    icon: Sparkles,
    title: "Personalized Recommendations",
    description: "AI suggests optimal classes, study methods, and learning resources based on individual patterns",
    highlights: ["Smart class matching", "Study optimization", "Resource curation"]
  },
  {
    icon: Award,
    title: "Achievement System",
    description: "Gamified learning with AI-powered milestones that keep students motivated and engaged",
    highlights: ["Adaptive challenges", "Progress celebrations", "Goal setting"]
  }
]

const comparisonData = [
  {
    title: "Traditional Platforms",
    features: ["Basic tools", "Manual processes", "Limited insights"],
    highlighted: false
  },
  {
    title: "Enterprise Solutions",
    features: ["Complex setup", "Expensive licensing", "Steep learning curve"],
    highlighted: false
  },
  {
    title: "Anux Classroom",
    features: ["AI-powered everything", "Predictive analytics", "Personalized learning"],
    highlighted: true
  }
]

export function FeatureShowcase() {
  return (
    <section className="py-20 bg-surface-1" id="features">
      <div className="container mx-auto px-4">
        {/* Section header - Material Design */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-primary-100 px-4 py-2 text-sm font-medium text-primary mb-6">
            <Sparkles className="w-4 h-4" />
            <span>ADVANCED AI FEATURES</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-medium mb-4 text-foreground">
            Why Anux Stands Out
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Our AI-powered features go beyond traditional classroom management to deliver truly personalized education
          </p>
        </motion.div>

        {/* Features grid - Staggered layout with tilt effects */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30, rotateX: 5 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              whileHover={{ 
                y: -8,
                rotateX: 2,
                rotateY: 2,
                transition: { duration: 0.3 }
              }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true, margin: "-50px" }}
              className="relative group"
            >
              {/* Card with enhanced shadow and depth */}
              <div className={landingComponents.featureCard + " p-6 h-full relative overflow-hidden"}>
                {/* Background pattern for texture */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_2px_2px,rgba(39,99,229,0.1)_1px,transparent_0)] bg-[size:20px_20px] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                {/* Content */}
                <div className="relative z-10">
                  {/* Icon with glow effect */}
                  <div className="relative w-14 h-14 rounded-xl bg-primary-100 flex items-center justify-center mb-5 group-hover:bg-primary-200 transition-colors duration-300 group-hover:shadow-lg">
                    <feature.icon className="w-7 h-7 text-primary group-hover:scale-110 transition-transform duration-300" />
                  </div>

                  <h3 className="text-lg font-medium mb-3 text-foreground group-hover:text-primary transition-colors duration-300">{feature.title}</h3>
                  <p className="text-muted-foreground mb-5 text-sm leading-relaxed">{feature.description}</p>

                  {/* Highlights */}
                  <div className="space-y-2">
                    {feature.highlights.map((highlight, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground group-hover:text-foreground transition-colors duration-300">
                        <div className="w-4 h-4 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors duration-300">
                          <Check className="w-2.5 h-2.5 text-primary" />
                        </div>
                        <span>{highlight}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Hover indicator arrow */}
                <div className="absolute bottom-4 right-4 w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:bg-primary">
                  <ArrowRight className="w-4 h-4 text-primary group-hover:text-white transition-colors duration-300" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Comparison section - Interactive toggle */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="rounded-2xl bg-white shadow-[0px_4px_6px_0px_rgba(60,64,67,0.08),0px_8px_12px_6px_rgba(60,64,67,0.04)] p-8 relative overflow-hidden"
        >
          {/* Decorative background element */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl" />
          
          <h3 className="text-2xl font-medium text-center mb-8 text-foreground relative z-10">
            How We Compare to Traditional Platforms
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
            {comparisonData.map((item, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.7 + index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -4 }}
                className={`text-center p-5 rounded-xl transition-all duration-300 cursor-default ${
                  item.highlighted 
                    ? "bg-primary/5 border-2 border-primary/30 shadow-lg" 
                    : "bg-surface-2 hover:bg-surface-3"
                }`}
              >
                <div className={`text-lg font-medium mb-3 ${
                  item.highlighted ? "text-primary" : "text-foreground"
                }`}>
                  {item.title}
                </div>
                <div className="space-y-2">
                  {item.features.map((feature, i) => (
                    <div key={i} className={`text-sm ${
                      item.highlighted ? "font-medium text-foreground" : "text-muted-foreground"
                    }`}>
                      {feature}
                    </div>
                  ))}
                </div>
                {item.highlighted && (
                  <div className="mt-3 w-8 h-1 bg-primary rounded-full mx-auto" />
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* CTA section - Enhanced with floating effect */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="text-center mt-16"
        >
          <motion.div
            whileHover={{ y: -8 }}
            transition={{ duration: 0.3 }}
            className="rounded-2xl bg-gradient-to-br from-primary to-primary-600 p-8 shadow-[0px_8px_12px_6px_rgba(39,99,229,0.3),0px_16px_24px_12px_rgba(39,99,229,0.2)] relative overflow-hidden"
          >
            {/* Decorative circles */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/5 rounded-full" />
            
            <div className="relative z-10">
              <h3 className="text-2xl md:text-3xl font-medium mb-4 text-white">
                Ready to Transform Your Classroom?
              </h3>
              <p className="text-lg text-white/90 mb-8 max-w-2xl mx-auto">
                Join thousands of educators who are already using AI to create better learning experiences
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <div className="rounded-xl bg-white px-8 py-4 shadow-lg">
                  <div className="text-center">
                    <div className="text-2xl font-medium text-primary">Free Trial</div>
                    <div className="text-sm text-muted-foreground">No credit card required</div>
                  </div>
                </div>
                <div className="rounded-xl bg-white/10 px-8 py-4 border border-white/30 backdrop-blur-sm">
                  <div className="text-center">
                    <div className="text-2xl font-medium text-white">5-Min Setup</div>
                    <div className="text-sm text-white/80">Start using AI instantly</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
