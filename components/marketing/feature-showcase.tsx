"use client"

import { motion } from "framer-motion"
import { Brain, Target, Users, Zap, Sparkles, BarChart3, BookOpen, Award, Check } from "lucide-react"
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

        {/* Features grid - Material Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={landingComponents.featureCard + " p-6 group"}
            >
              {/* Icon */}
              <div className="w-14 h-14 rounded-xl bg-primary-100 flex items-center justify-center mb-5 group-hover:bg-primary-200 transition-colors duration-200">
                <feature.icon className="w-7 h-7 text-primary" />
              </div>

              {/* Content */}
              <h3 className="text-lg font-medium mb-3 text-foreground">{feature.title}</h3>
              <p className="text-muted-foreground mb-5 text-sm leading-relaxed">{feature.description}</p>

              {/* Highlights */}
              <div className="space-y-2">
                {feature.highlights.map((highlight, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <div className="w-4 h-4 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Check className="w-2.5 h-2.5 text-primary" />
                    </div>
                    <span>{highlight}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Comparison section - Material Design */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="rounded-2xl bg-white shadow-[0px_1px_2px_0px_rgba(60,64,67,0.08),0px_1px_3px_1px_rgba(60,64,67,0.04)] p-8"
        >
          <h3 className="text-2xl font-medium text-center mb-8 text-foreground">
            How We Compare to Traditional Platforms
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {comparisonData.map((item, index) => (
              <div 
                key={index} 
                className={`text-center p-5 rounded-xl ${
                  item.highlighted 
                    ? "bg-primary/5 border-2 border-primary/20" 
                    : "bg-surface-2"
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
              </div>
            ))}
          </div>
        </motion.div>

        {/* CTA section - Material Design */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="text-center mt-16"
        >
          <div className="rounded-2xl bg-gradient-to-br from-primary to-primary-600 p-8 shadow-lg">
            <h3 className="text-2xl md:text-3xl font-medium mb-4 text-white">
              Ready to Transform Your Classroom?
            </h3>
            <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto">
              Join thousands of educators who are already using AI to create better learning experiences
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <div className="rounded-xl bg-white px-8 py-4 shadow-md">
                <div className="text-center">
                  <div className="text-2xl font-medium text-primary">Free Trial</div>
                  <div className="text-sm text-muted-foreground">No credit card required</div>
                </div>
              </div>
              <div className="rounded-xl bg-white/10 px-8 py-4 border border-white/20">
                <div className="text-center">
                  <div className="text-2xl font-medium text-white">5-Min Setup</div>
                  <div className="text-sm text-white/70">Start using AI instantly</div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
