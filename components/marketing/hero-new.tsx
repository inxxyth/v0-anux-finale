"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import { ArrowRight, Sparkles, Brain, Users, Target, Zap, CheckCircle } from "lucide-react"

export function HeroNew() {
  return (
    <section className="relative overflow-hidden border-b-4 border-foreground bg-gradient-to-br from-background via-purple-50/20 to-blue-50/20 py-20 md:py-32">
      {/* Animated background elements */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-300/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-300/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-green-300/20 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      {/* Grid pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#2563eb10_1px,transparent_1px),linear-gradient(to_bottom,#2563eb10_1px,transparent_1px)] bg-[size:24px_24px]" />

      <div className="container relative mx-auto px-4">
        <div className="mx-auto max-w-5xl">
          {/* Announcement badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8 inline-flex items-center gap-2 border-4 border-foreground bg-gradient-to-r from-purple-500 to-blue-500 px-6 py-3 shadow-[6px_6px_0px_0px_#000000]"
          >
            <Sparkles className="h-5 w-5 text-white animate-pulse" />
            <span className="text-sm font-bold text-white">Revolutionary AI Classroom Platform - Now Live!</span>
          </motion.div>

          {/* Main headline */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-center mb-8"
          >
            <h1 className="mb-6 text-5xl font-black leading-tight tracking-tight md:text-7xl lg:text-8xl">
              The Future of
              <br />
              <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                Education is Here
              </span>
            </h1>
            
            {/* Sub-headline */}
            <p className="mx-auto mb-8 max-w-3xl text-xl text-muted-foreground md:text-2xl font-medium">
              Transform your classroom with AI-powered teaching tools, intelligent student insights, 
              and personalized learning experiences that <span className="font-bold text-primary">surpass Google Classroom & Microsoft Teams</span>
            </p>
          </motion.div>

          {/* Key benefits row */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 max-w-4xl mx-auto"
          >
            <div className="border-4 border-foreground bg-white p-4 shadow-[4px_4px_0px_0px_#000000]">
              <div className="flex items-center gap-3 mb-2">
                <Brain className="w-6 h-6 text-purple-500" />
                <span className="font-bold">AI-Powered</span>
              </div>
              <p className="text-sm text-muted-foreground">Smart tutoring and personalized learning paths</p>
            </div>
            
            <div className="border-4 border-foreground bg-white p-4 shadow-[4px_4px_0px_0px_#000000]">
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-6 h-6 text-blue-500" />
                <span className="font-bold">Dual Roles</span>
              </div>
              <p className="text-sm text-muted-foreground">Complete solution for students AND teachers</p>
            </div>
            
            <div className="border-4 border-foreground bg-white p-4 shadow-[4px_4px_0px_0px_#000000]">
              <div className="flex items-center gap-3 mb-2">
                <Target className="w-6 h-6 text-green-500" />
                <span className="font-bold">Results Driven</span>
              </div>
              <p className="text-sm text-muted-foreground">95% student success rate with AI insights</p>
            </div>
          </motion.div>

          {/* CTA buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col items-center justify-center gap-4 sm:flex-row mb-16"
          >
            <Button
              size="lg"
              asChild
              className="h-16 px-8 text-lg font-bold border-4 border-foreground bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-[8px_8px_0px_0px_#000000] hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-[4px_4px_0px_0px_#000000] transition-all"
            >
              <Link href="/auth/signup">
                <Zap className="mr-2 h-5 w-5" />
                Start Free Trial
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="h-16 px-8 text-lg font-bold border-4 border-foreground bg-white shadow-[8px_8px_0px_0px_#000000] hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-[4px_4px_0px_0px_#000000] transition-all"
            >
              <Link href="#demo">Watch 2-Min Demo</Link>
            </Button>
          </motion.div>

          {/* Social proof bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="border-4 border-foreground bg-white p-6 shadow-[6px_6px_0px_0px_#000000] mb-16"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-3xl font-black text-purple-600 mb-1">10K+</div>
                <div className="text-sm text-muted-foreground font-medium">Active Students</div>
              </div>
              <div>
                <div className="text-3xl font-black text-blue-600 mb-1">500+</div>
                <div className="text-sm text-muted-foreground font-medium">Teacher Partners</div>
              </div>
              <div>
                <div className="text-3xl font-black text-green-600 mb-1">95%</div>
                <div className="text-sm text-muted-foreground font-medium">Success Rate</div>
              </div>
              <div>
                <div className="text-3xl font-black text-orange-600 mb-1">4.9/5</div>
                <div className="text-sm text-muted-foreground font-medium">User Rating</div>
              </div>
            </div>
          </motion.div>

          {/* Interactive demo preview */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="relative"
          >
            <div className="relative border-4 border-foreground bg-white p-4 shadow-[12px_12px_0px_0px_#000000]">
              {/* Demo browser frame */}
              <div className="border-2 border-foreground bg-gray-100 p-2">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-3 h-3 border-2 border-foreground bg-red-500 rounded-full"></div>
                  <div className="w-3 h-3 border-2 border-foreground bg-yellow-500 rounded-full"></div>
                  <div className="w-3 h-3 border-2 border-foreground bg-green-500 rounded-full"></div>
                  <div className="flex-1 border-2 border-foreground bg-white rounded px-2 py-1 text-xs font-mono">anux-classroom.ai/dashboard</div>
                </div>
                
                {/* Interactive demo content */}
                <div className="bg-white border-2 border-foreground p-6 min-h-[400px]">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Student view */}
                    <div className="border-2 border-purple-200 bg-purple-50 p-4">
                      <h3 className="font-black mb-3 flex items-center gap-2">
                        <Users className="w-5 h-5 text-purple-600" />
                        Student Dashboard
                      </h3>
                      <div className="space-y-2">
                        <div className="border-2 border-foreground bg-white p-3 shadow-[2px_2px_0px_0px_#000000]">
                          <div className="text-sm font-bold">AI Class Recommendations</div>
                          <div className="text-xs text-muted-foreground">Personalized for your learning style</div>
                        </div>
                        <div className="border-2 border-foreground bg-white p-3 shadow-[2px_2px_0px_0px_#000000]">
                          <div className="text-sm font-bold">Progress Tracking</div>
                          <div className="text-xs text-muted-foreground">Real-time AI insights</div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Teacher view */}
                    <div className="border-2 border-blue-200 bg-blue-50 p-4">
                      <h3 className="font-black mb-3 flex items-center gap-2">
                        <Target className="w-5 h-5 text-blue-600" />
                        Teacher Tools
                      </h3>
                      <div className="space-y-2">
                        <div className="border-2 border-foreground bg-white p-3 shadow-[2px_2px_0px_0px_#000000]">
                          <div className="text-sm font-bold">AI Assignment Creator</div>
                          <div className="text-xs text-muted-foreground">Generate in seconds</div>
                        </div>
                        <div className="border-2 border-foreground bg-white p-3 shadow-[2px_2px_0px_0px_#000000]">
                          <div className="text-sm font-bold">Student Insights</div>
                          <div className="text-xs text-muted-foreground">Predictive analytics</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Feature highlights */}
                  <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="w-12 h-12 border-4 border-purple-500 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                        <Brain className="w-6 h-6 text-purple-600" />
                      </div>
                      <div className="text-xs font-bold">AI Tutor</div>
                    </div>
                    <div className="text-center">
                      <div className="w-12 h-12 border-4 border-blue-500 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                        <Target className="w-6 h-6 text-blue-600" />
                      </div>
                      <div className="text-xs font-bold">Smart Analytics</div>
                    </div>
                    <div className="text-center">
                      <div className="w-12 h-12 border-4 border-green-500 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                        <CheckCircle className="w-6 h-6 text-green-600" />
                      </div>
                      <div className="text-xs font-bold">Class Management</div>
                    </div>
                    <div className="text-center">
                      <div className="w-12 h-12 border-4 border-orange-500 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-2">
                        <Zap className="w-6 h-6 text-orange-600" />
                      </div>
                      <div className="text-xs font-bold">Instant Insights</div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Floating badges */}
              <div className="absolute -top-4 -right-4 border-4 border-foreground bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-2 shadow-[4px_4px_0px_0px_#000000] animate-pulse">
                <span className="text-sm font-bold text-white">LIVE DEMO</span>
              </div>
              <div className="absolute -bottom-4 -left-4 border-4 border-foreground bg-green-500 px-4 py-2 shadow-[4px_4px_0px_0px_#000000]">
                <span className="text-sm font-bold text-white">Try Free</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
