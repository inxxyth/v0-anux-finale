"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import { ArrowRight, Sparkles, Brain, Users, Target, Zap, CheckCircle, Play, Layers, Code, Globe } from "lucide-react"
import { landingComponents } from "@/lib/material-design"
import { fadeInLeft, fadeInRight, floatAnimation, hoverLift, scaleIn } from "@/lib/animations"

export function HeroNew() {
  return (
    <section className="relative overflow-hidden bg-surface-2 py-16 md:py-24 lg:py-32">
      {/* Pattern background for visual texture */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(39,99,229,0.15)_1px,transparent_0)] bg-[size:40px_40px]" />
      
      {/* Floating decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-32 h-32 rounded-2xl bg-primary/10 backdrop-blur-sm border border-primary/20 animate-[float_4s_ease-in-out_infinite]" />
        <div className="absolute top-40 right-40 w-24 h-24 rounded-full bg-primary/5 backdrop-blur-sm border border-primary/10 animate-[float_5s_ease-in-out_infinite_0.5s]" />
        <div className="absolute bottom-20 left-20 w-20 h-20 rounded-lg bg-primary/8 backdrop-blur-sm border border-primary/15 animate-[float_6s_ease-in-out_infinite_1s]" />
        <div className="absolute top-1/2 left-10 w-16 h-16 rounded-full bg-primary/6 backdrop-blur-sm border border-primary/10 animate-[float_4.5s_ease-in-out_infinite_1.5s]" />
      </div>

      <div className="container relative mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          
          {/* Left side - Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="space-y-8"
          >
            {/* Announcement badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="inline-flex items-center gap-2 rounded-full bg-primary-100 px-4 py-2 text-sm font-medium text-primary-700 shadow-sm border border-primary/200">
                <Sparkles className="h-4 w-4" />
                <span>AI-Powered Classroom Platform - Now Live</span>
              </div>
            </motion.div>

            {/* Main headline */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-medium leading-tight tracking-tight text-foreground mb-6">
                The Future of{" "}
                <span className="text-primary relative inline-block">
                  Education is Here
                  <motion.div
                    className="absolute -bottom-2 left-0 w-full h-1 bg-primary/30 rounded"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.8, delay: 0.8 }}
                  />
                </span>
              </h1>
              
              <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-xl">
                Transform your classroom with AI-powered teaching tools, intelligent student insights, 
                and personalized learning experiences that deliver{" "}
                <span className="font-medium text-primary">revolutionary educational outcomes</span>
              </p>
            </motion.div>

            {/* Key benefits - stacked layout */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="space-y-3"
            >
              {[
                { icon: Brain, text: "AI-Powered tutoring and personalized learning" },
                { icon: Users, text: "Complete solution for students AND teachers" },
                { icon: Target, text: "95% student success rate with AI insights" }
              ].map((benefit, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.5 + index * 0.1 }}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white shadow-[0px_1px_2px_0px_rgba(60,64,67,0.08),0px_1px_3px_1px_rgba(60,64,67,0.04)] hover:shadow-[0px_2px_3px_0px_rgba(60,64,67,0.08),0px_4px_8px_3px_rgba(60,64,67,0.04)] transition-shadow duration-200"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center flex-shrink-0">
                    <benefit.icon className="w-5 h-5 text-primary" />
                  </div>
                  <span className="font-medium text-foreground text-sm">{benefit.text}</span>
                </motion.div>
              ))}
            </motion.div>

            {/* CTA buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Button
                size="lg"
                asChild
                className="h-14 px-8 text-base font-medium rounded-xl bg-primary text-white shadow-lg hover:shadow-xl hover:bg-primary-600 transition-all duration-200"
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

            {/* Social proof stats - horizontal */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="pt-6 border-t border-surface-4"
            >
              <div className="grid grid-cols-2 gap-6">
                {[
                  { value: "10K+", label: "Active Students" },
                  { value: "500+", label: "Teacher Partners" },
                  { value: "95%", label: "Success Rate" },
                  { value: "4.9/5", label: "User Rating" }
                ].map((stat, index) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.9 + index * 0.1 }}
                  >
                    <div className="text-2xl md:text-3xl font-medium text-primary">{stat.value}</div>
                    <div className="text-xs text-muted-foreground font-medium">{stat.label}</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>

          {/* Right side - Interactive Demo Preview */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="relative"
          >
            {/* Main demo card with layered depth */}
            <div className="relative">
              {/* Background layer for depth */}
              <div className="absolute -top-4 -left-4 w-full h-full rounded-2xl bg-primary/10" />
              
              {/* Main demo browser */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ y: -5 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="relative rounded-2xl bg-white shadow-[0px_4px_6px_0px_rgba(60,64,67,0.08),0px_8px_12px_6px_rgba(60,64,67,0.04)] overflow-hidden"
              >
                {/* Browser frame */}
                <div className="bg-surface-3 px-4 py-3 flex items-center gap-2 border-b border-surface-4">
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
                
                {/* Demo content */}
                <div className="p-5 bg-surface-1">
                  <div className="space-y-4">
                    {/* Dashboard header */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                          <Layers className="w-4 h-4 text-white" />
                        </div>
                        <div className="font-medium text-sm text-foreground">Dashboard</div>
                      </div>
                      <div className="flex gap-2">
                        <div className="w-2 h-2 rounded-full bg-primary" />
                        <div className="w-2 h-2 rounded-full bg-primary/50" />
                      </div>
                    </div>
                    
                    {/* Stats row */}
                    <div className="grid grid-cols-3 gap-2 mb-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="rounded-lg bg-white p-2 shadow-sm">
                          <div className="w-full h-2 bg-surface-3 rounded mb-2" />
                          <div className="w-3/4 h-2 bg-primary/20 rounded" />
                        </div>
                      ))}
                    </div>
                    
                    {/* Main content area */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-lg bg-white p-3 shadow-sm">
                        <div className="w-6 h-6 rounded bg-primary/10 mb-2" />
                        <div className="w-full h-2 bg-surface-3 rounded mb-1" />
                        <div className="w-2/3 h-2 bg-surface-3 rounded" />
                      </div>
                      <div className="rounded-lg bg-white p-3 shadow-sm">
                        <div className="w-6 h-6 rounded bg-primary/10 mb-2" />
                        <div className="w-full h-2 bg-surface-3 rounded mb-1" />
                        <div className="w-2/3 h-2 bg-surface-3 rounded" />
                      </div>
                    </div>
                    
                    {/* Bottom row */}
                    <div className="rounded-lg bg-white p-3 shadow-sm">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-4 h-4 rounded bg-primary/10" />
                        <div className="w-1/3 h-2 bg-surface-3 rounded" />
                      </div>
                      <div className="w-full h-2 bg-surface-3 rounded" />
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
            
            {/* Floating feature badges */}
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.8, type: "spring" }}
              className="absolute -right-4 top-1/4 rounded-xl bg-white shadow-lg px-4 py-2 flex items-center gap-2 border border-surface-4"
            >
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Brain className="w-4 h-4 text-white" />
              </div>
              <div className="text-xs font-medium text-foreground">AI Tutor</div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.9, type: "spring" }}
              className="absolute -left-4 bottom-1/4 rounded-xl bg-white shadow-lg px-4 py-2 flex items-center gap-2 border border-surface-4"
            >
              <div className="w-8 h-8 rounded-lg bg-success flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-white" />
              </div>
              <div className="text-xs font-medium text-foreground">Verified</div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
