"use client"

import { motion } from "framer-motion"
import { Brain, Target, Users, Zap, Sparkles, BarChart3, BookOpen, Award } from "lucide-react"

// Exact neobrutalist design constants from existing codebase
const neo = "border-[3px] border-foreground bg-background shadow-[4px_4px_0px_0px_#000000]"
const neoCard = "border-[3px] border-foreground bg-background shadow-[6px_6px_0px_0px_#000000]"

const features = [
  {
    icon: Brain,
    title: "AI-Powered Tutoring",
    description: "24/7 intelligent tutoring that adapts to each student's learning style and pace",
    color: "from-purple-500 to-purple-600",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-500",
    highlights: ["Personalized learning paths", "Instant homework help", "Concept mastery tracking"]
  },
  {
    icon: Target,
    title: "Smart Analytics",
    description: "Predictive insights that help teachers identify at-risk students and optimize teaching strategies",
    color: "from-blue-500 to-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-500",
    highlights: ["Real-time progress monitoring", "Performance predictions", "Intervention recommendations"]
  },
  {
    icon: BookOpen,
    title: "Intelligent Assignment Creation",
    description: "AI-generated assignments, quizzes, and projects tailored to your curriculum and student needs",
    color: "from-green-500 to-green-600",
    bgColor: "bg-green-50",
    borderColor: "border-green-500",
    highlights: ["Auto-generated rubrics", "Differentiation built-in", "Time-saving templates"]
  },
  {
    icon: Users,
    title: "Dual-Role Classroom",
    description: "Complete solution for both students and teachers with role-specific AI tools and insights",
    color: "from-orange-500 to-orange-600",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-500",
    highlights: ["Student progress tracking", "Teacher analytics", "Seamless collaboration"]
  },
  {
    icon: Sparkles,
    title: "Personalized Recommendations",
    description: "AI suggests optimal classes, study methods, and learning resources based on individual patterns",
    color: "from-pink-500 to-pink-600",
    bgColor: "bg-pink-50",
    borderColor: "border-pink-500",
    highlights: ["Smart class matching", "Study optimization", "Resource curation"]
  },
  {
    icon: Award,
    title: "Achievement System",
    description: "Gamified learning with AI-powered milestones that keep students motivated and engaged",
    color: "from-yellow-500 to-yellow-600",
    bgColor: "bg-yellow-50",
    borderColor: "border-yellow-500",
    highlights: ["Adaptive challenges", "Progress celebrations", "Goal setting"]
  }
]

export function FeatureShowcase() {
  return (
    <section className="py-20 bg-background" id="features">
      <div className="container mx-auto px-4">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 border-4 border-foreground bg-gradient-to-r from-purple-500 to-blue-500 px-4 py-2 shadow-[4px_4px_0px_0px_#000000] mb-6">
            <Sparkles className="w-4 h-4 text-white" />
            <span className="text-sm font-bold text-white">ADVANCED AI FEATURES</span>
          </div>
          <h2 className="text-4xl font-black mb-4">Why Anux Surpasses the Competition</h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Our AI-powered features go beyond traditional classroom management to deliver truly personalized education
          </p>
        </motion.div>

        {/* Features grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={neoCard + " p-6 group hover:shadow-[8px_8px_0px_0px_#000000] transition-all"}
            >
              {/* Icon */}
              <div className={`w-16 h-16 border-4 ${feature.borderColor} ${feature.bgColor} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                <feature.icon className={`w-8 h-8 bg-gradient-to-r ${feature.color} bg-clip-text text-transparent`} />
              </div>

              {/* Content */}
              <h3 className="text-xl font-black mb-3">{feature.title}</h3>
              <p className="text-muted-foreground mb-6">{feature.description}</p>

              {/* Highlights */}
              <div className="space-y-2">
                {feature.highlights.map((highlight, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${feature.color}`}></div>
                    <span>{highlight}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Comparison section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className={neoCard + " p-8"}
        >
          <h3 className="text-2xl font-black text-center mb-8">How We Compare to Traditional Platforms</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-lg font-bold mb-2">Basic Features</div>
              <div className="space-y-2">
                <div className="text-sm">Class management</div>
                <div className="text-sm">Assignment posting</div>
                <div className="text-sm">Grade tracking</div>
              </div>
            </div>
            
            <div className="text-center">
              <div className="text-lg font-bold mb-2 text-blue-600">Google Classroom</div>
              <div className="space-y-2">
                <div className="text-sm">Basic tools</div>
                <div className="text-sm">Manual grading</div>
                <div className="text-sm">Limited insights</div>
              </div>
            </div>
            
            <div className="text-center">
              <div className="text-lg font-bold mb-2 text-green-600">Microsoft Teams</div>
              <div className="space-y-2">
                <div className="text-sm">Integration focus</div>
                <div className="text-sm">Complex setup</div>
                <div className="text-sm">Expensive licensing</div>
              </div>
            </div>
            
            <div className="text-center border-4 border-purple-500 bg-purple-50 p-4">
              <div className="text-lg font-black mb-2 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">Anux Classroom</div>
              <div className="space-y-2">
                <div className="text-sm font-bold">AI-powered everything</div>
                <div className="text-sm font-bold">Predictive analytics</div>
                <div className="text-sm font-bold">Personalized learning</div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* CTA section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="text-center mt-16"
        >
          <div className="border-4 border-foreground bg-gradient-to-r from-purple-500 to-blue-500 p-1">
            <div className="bg-background p-8">
              <h3 className="text-3xl font-black mb-4">Ready to Transform Your Classroom?</h3>
              <p className="text-xl text-muted-foreground mb-6 max-w-2xl mx-auto">
                Join thousands of educators who are already using AI to create better learning experiences
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <div className="border-4 border-foreground bg-white px-6 py-3 shadow-[4px_4px_0px_0px_#000000]">
                  <div className="text-center">
                    <div className="text-2xl font-black">Free Trial</div>
                    <div className="text-sm text-muted-foreground">No credit card required</div>
                  </div>
                </div>
                <div className="border-4 border-foreground bg-white px-6 py-3 shadow-[4px_4px_0px_0px_#000000]">
                  <div className="text-center">
                    <div className="text-2xl font-black">5-Min Setup</div>
                    <div className="text-sm text-muted-foreground">Start using AI instantly</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
