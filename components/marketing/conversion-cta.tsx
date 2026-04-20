"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { ArrowRight, CheckCircle, Zap, Shield, Clock } from "lucide-react"
import { landingComponents } from "@/lib/material-design"
import { Button } from "@/components/ui/button"

const benefits = [
  "No credit card required",
  "Full access to all AI features",
  "Setup in under 5 minutes",
  "Cancel anytime, no questions asked"
]

const trustIndicators = [
  { icon: Shield, label: "Secure", sublabel: "256-bit encryption" },
  { icon: CheckCircle, label: "Verified", sublabel: "SOC 2 compliant" },
  { icon: Zap, label: "Fast", sublabel: "5-min setup" }
]

export function ConversionCTA() {
  return (
    <section className="py-20 bg-surface-2">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl mx-auto"
        >
          {/* Main CTA card - Material Design */}
          <div className="rounded-2xl bg-white shadow-[0px_1px_2px_0px_rgba(60,64,67,0.08),0px_2px_6px_2px_rgba(60,64,67,0.04)] p-8 md:p-12">
            <div className="text-center mb-10">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 rounded-full bg-warning/10 px-4 py-2 text-sm font-medium text-warning mb-6">
                <Zap className="w-4 h-4" />
                <span>Limited Time Offer</span>
              </div>
              
              <h2 className="text-3xl md:text-4xl font-medium mb-4 text-foreground">
                Start Your <span className="text-primary">AI Education Journey</span> Today
              </h2>
              
              <p className="text-lg text-muted-foreground leading-relaxed">
                Join thousands of students and teachers who are already transforming education with AI
              </p>
            </div>

            {/* Benefits grid - Material Design */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-10">
              {benefits.map((benefit, index) => (
                <motion.div
                  key={benefit}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
                  className="flex items-center gap-3 p-3 rounded-lg bg-surface-2"
                >
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <span className="text-sm font-medium text-foreground">{benefit}</span>
                </motion.div>
              ))}
            </div>

            {/* CTA buttons - Material Design */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-10">
              <Button
                size="lg"
                asChild
                className="h-14 px-8 text-base font-medium rounded-xl bg-primary text-white shadow-md hover:shadow-lg hover:bg-primary-600 transition-all duration-200"
              >
                <Link href="/auth/signup" className="flex items-center gap-2">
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
                  <Clock className="h-5 w-5" />
                  Book Demo Call
                </Link>
              </Button>
            </div>

            {/* Trust indicators - Material Design */}
            <div className="rounded-xl bg-surface-2 p-6">
              <div className="flex items-center justify-center gap-8 md:gap-12">
                {trustIndicators.map((indicator, index) => (
                  <div key={index} className="text-center">
                    <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center mx-auto mb-2 shadow-sm">
                      <indicator.icon className="w-6 h-6 text-success" />
                    </div>
                    <div className="text-sm font-medium text-foreground">{indicator.label}</div>
                    <div className="text-xs text-muted-foreground">{indicator.sublabel}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Urgency section - Material Design */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-6 text-center"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-error/10 px-6 py-3 text-sm font-medium text-error">
              <Clock className="w-4 h-4" />
              <span>Special offer expires in 24 hours - Get 50% off your first month!</span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
