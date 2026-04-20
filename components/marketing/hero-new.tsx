"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import { ArrowRight, Sparkles, Brain, Users, Target, Zap, CheckCircle, Play } from "lucide-react"
import { landingComponents } from "@/lib/material-design"

export function HeroNew() {
  return (
    <section className="relative overflow-hidden bg-surface-2 py-20 md:py-28">
      {/* Subtle gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-surface-1 via-surface-2 to-primary-50/30" />
      
      {/* Soft decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 right-20 w-96 h-96 bg-primary-100/40 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-20 w-72 h-72 bg-primary-50/50 rounded-full blur-3xl" />
      </div>

      <div className="container relative mx-auto px-4">
        <div className="mx-auto max-w-5xl">
          
          {/* Announcement badge - Material Design style */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8 flex justify-center"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-primary-100 px-4 py-2 text-sm font-medium text-primary-700 shadow-sm">
              <Sparkles className="h-4 w-4" />
              <span>AI-Powered Classroom Platform - Now Live</span>
            </div>
          </motion.div>

          {/* Main headline - Material Typography */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-center mb-8"
          >
            <h1 className="mb-6 text-4xl md:text-5xl lg:text-6xl font-medium leading-tight tracking-tight text-foreground">
              The Future of
              <br />
              <span className="text-primary">
                Education is Here
              </span>
            </h1>
            
            {/* Sub-headline - Material body large */}
            <p className="mx-auto mb-8 max-w-2xl text-lg md:text-xl text-muted-foreground leading-relaxed">
              Transform your classroom with AI-powered teaching tools, intelligent student insights, 
              and personalized learning experiences that deliver <span className="font-medium text-primary">revolutionary educational outcomes</span>
            </p>
          </motion.div>

          {/* Key benefits row - Material Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12 max-w-4xl mx-auto"
          >
            <div className={landingComponents.featureCard + " p-5"}>
              <div className="flex items-center gap-3 mb-3">
                <div className={landingComponents.featureIcon}>
                  <Brain className="w-6 h-6 text-primary" />
                </div>
                <span className="font-medium text-foreground">AI-Powered</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">Smart tutoring and personalized learning paths</p>
            </div>
            
            <div className={landingComponents.featureCard + " p-5"}>
              <div className="flex items-center gap-3 mb-3">
                <div className={landingComponents.featureIcon}>
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <span className="font-medium text-foreground">Dual Roles</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">Complete solution for students AND teachers</p>
            </div>
            
            <div className={landingComponents.featureCard + " p-5"}>
              <div className="flex items-center gap-3 mb-3">
                <div className={landingComponents.featureIcon}>
                  <Target className="w-6 h-6 text-primary" />
                </div>
                <span className="font-medium text-foreground">Results Driven</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">95% student success rate with AI insights</p>
            </div>
          </motion.div>

          {/* CTA buttons - Material Design */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          >
            <Button
              size="lg"
              asChild
              className="h-14 px-8 text-base font-medium rounded-xl bg-primary text-white shadow-md hover:shadow-lg hover:bg-primary-600 transition-all duration-200"
            >
              <Link href="/auth/signup" className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Start Free Trial
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
            
            <Button
              size="lg"
              variant="outline"
              asChild
              className="h-14 px-8 text-base font-medium rounded-xl border-2 border-primary text-primary hover:bg-primary-50 transition-all duration-200"
            >
              <Link href="#demo" className="flex items-center gap-2">
                <Play className="h-5 w-5" />
                Watch Demo
              </Link>
            </Button>
          </motion.div>

          {/* Social proof bar - Material Design stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className={landingComponents.statCard + " mb-16"}
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-3xl font-medium text-primary mb-1">10K+</div>
                <div className="text-sm text-muted-foreground font-medium">Active Students</div>
              </div>
              <div>
                <div className="text-3xl font-medium text-primary mb-1">500+</div>
                <div className="text-sm text-muted-foreground font-medium">Teacher Partners</div>
              </div>
              <div>
                <div className="text-3xl font-medium text-primary mb-1">95%</div>
                <div className="text-sm text-muted-foreground font-medium">Success Rate</div>
              </div>
              <div>
                <div className="text-3xl font-medium text-primary mb-1">4.9/5</div>
                <div className="text-sm text-muted-foreground font-medium">User Rating</div>
              </div>
            </div>
          </motion.div>

          {/* Interactive demo preview - Material Design */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="relative"
          >
            <div className="rounded-2xl bg-white shadow-lg overflow-hidden">
              {/* Demo browser frame - Material style */}
              <div className="bg-surface-3 px-4 py-3 flex items-center gap-2">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                </div>
                <div className="flex-1 mx-4">
                  <div className="bg-surface-1 rounded-lg px-3 py-1.5 text-xs text-muted-foreground font-mono">
                    anux-classroom.ai/dashboard
                  </div>
                </div>
              </div>
              
              {/* Interactive demo content - Clean Material Design */}
              <div className="p-6 min-h-[400px] bg-surface-1">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Student view */}
                  <div className="rounded-xl bg-white shadow-sm p-5">
                    <h3 className="font-medium text-lg mb-4 flex items-center gap-2 text-foreground">
                      <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                        <Users className="w-4 h-4 text-primary" />
                      </div>
                      Student Dashboard
                    </h3>
                    <div className="space-y-3">
                      <div className="rounded-lg bg-surface-2 p-3 hover:bg-surface-3 transition-colors cursor-pointer">
                        <div className="font-medium text-sm text-foreground">AI Class Recommendations</div>
                        <div className="text-xs text-muted-foreground mt-1">Personalized for your learning style</div>
                      </div>
                      <div className="rounded-lg bg-surface-2 p-3 hover:bg-surface-3 transition-colors cursor-pointer">
                        <div className="font-medium text-sm text-foreground">Progress Tracking</div>
                        <div className="text-xs text-muted-foreground mt-1">Real-time AI insights</div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Teacher view */}
                  <div className="rounded-xl bg-white shadow-sm p-5">
                    <h3 className="font-medium text-lg mb-4 flex items-center gap-2 text-foreground">
                      <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                        <Target className="w-4 h-4 text-primary" />
                      </div>
                      Teacher Tools
                    </h3>
                    <div className="space-y-3">
                      <div className="rounded-lg bg-surface-2 p-3 hover:bg-surface-3 transition-colors cursor-pointer">
                        <div className="font-medium text-sm text-foreground">AI Assignment Creator</div>
                        <div className="text-xs text-muted-foreground mt-1">Generate in seconds</div>
                      </div>
                      <div className="rounded-lg bg-surface-2 p-3 hover:bg-surface-3 transition-colors cursor-pointer">
                        <div className="font-medium text-sm text-foreground">Student Insights</div>
                        <div className="text-xs text-muted-foreground mt-1">Predictive analytics</div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Feature highlights - Material chips */}
                <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { icon: Brain, label: "AI Tutor" },
                    { icon: Target, label: "Smart Analytics" },
                    { icon: CheckCircle, label: "Class Management" },
                    { icon: Zap, label: "Instant Insights" },
                  ].map((feature, index) => (
                    <div key={index} className="text-center">
                      <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center mx-auto mb-2">
                        <feature.icon className="w-5 h-5 text-primary" />
                      </div>
                      <div className="text-xs font-medium text-muted-foreground">{feature.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Floating badges - Material style */}
            <div className="absolute -right-3 -top-3 rounded-full bg-primary px-4 py-2 text-sm font-medium text-white shadow-md">
              Live Demo
            </div>
            <div className="absolute -bottom-3 -left-3 rounded-full bg-success px-4 py-2 text-sm font-medium text-white shadow-md">
              Try Free
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
