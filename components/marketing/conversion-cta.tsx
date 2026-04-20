"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { ArrowRight, CheckCircle, Zap, Shield, Clock } from "lucide-react"

// Exact neobrutalist design constants from existing codebase
const neo = "border-[3px] border-foreground bg-background shadow-[4px_4px_0px_0px_#000000]"
const neoCard = "border-[3px] border-foreground bg-background shadow-[6px_6px_0px_0px_#000000]"

const benefits = [
  "No credit card required",
  "Full access to all AI features",
  "Setup in under 5 minutes",
  "Cancel anytime, no questions asked"
]

export function ConversionCTA() {
  return (
    <section className="py-20 bg-gradient-to-b from-background to-primary/5">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl mx-auto"
        >
          {/* Main CTA card */}
          <div className={neoCard + " p-8 md:p-12 bg-gradient-to-br from-white to-[#2763e5]/10"}>
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 border-4 border-foreground bg-gradient-to-r from-[#2763e5] to-[#1a4db8] px-4 py-2 shadow-[4px_4px_0px_0px_#000000] mb-6">
                <Zap className="w-4 h-4 text-white" />
                <span className="text-sm font-bold text-white">LIMITED TIME OFFER</span>
              </div>
              
              <h2 className="text-4xl font-black mb-4">
                Start Your <span className="bg-gradient-to-r from-[#2763e5] to-[#1a4db8] bg-clip-text text-transparent">AI Education Journey</span> Today
              </h2>
              
              <p className="text-xl text-muted-foreground mb-8">
                Join thousands of students and teachers who are already transforming education with AI
              </p>
            </div>

            {/* Benefits grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {benefits.map((benefit, index) => (
                <motion.div
                  key={benefit}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-8 h-8 border-4 border-[#2763e5] bg-white rounded-full flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-4 h-4 text-[#2763e5]" />
                  </div>
                  <span className="font-medium">{benefit}</span>
                </motion.div>
              ))}
            </div>

            {/* CTA buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <Link href="/auth/signup">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="h-16 px-8 text-lg font-bold border-4 border-foreground bg-gradient-to-r from-[#2763e5] to-[#1a4db8] text-white shadow-[8px_8px_0px_0px_#000000] hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-[4px_4px_0px_0px_#000000] transition-all flex items-center justify-center gap-2"
                >
                  Start Free Trial
                  <ArrowRight className="w-5 h-5" />
                </motion.button>
              </Link>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="h-16 px-8 text-lg font-bold border-4 border-foreground bg-white shadow-[8px_8px_0px_0px_#000000] hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-[4px_4px_0px_0px_#000000] transition-all flex items-center gap-2"
              >
                <Clock className="w-5 h-5" />
                Book Demo Call
              </motion.button>
            </div>

            {/* Trust indicators */}
            <div className="border-4 border-foreground bg-white p-6 shadow-[4px_4px_0px_0px_#000000]">
              <div className="flex items-center justify-center gap-8">
                <div className="text-center">
                  <div className="w-12 h-12 border-4 border-[#2763e5] bg-white rounded-full flex items-center justify-center mx-auto mb-2">
                    <Shield className="w-6 h-6 text-[#2763e5]" />
                  </div>
                  <div className="text-sm font-bold">Secure</div>
                  <div className="text-xs text-muted-foreground">256-bit encryption</div>
                </div>
                
                <div className="text-center">
                  <div className="w-12 h-12 border-4 border-[#2763e5] bg-white rounded-full flex items-center justify-center mx-auto mb-2">
                    <CheckCircle className="w-6 h-6 text-[#2763e5]" />
                  </div>
                  <div className="text-sm font-bold">Verified</div>
                  <div className="text-xs text-muted-foreground">SOC 2 compliant</div>
                </div>
                
                <div className="text-center">
                  <div className="w-12 h-12 border-4 border-[#2763e5] bg-white rounded-full flex items-center justify-center mx-auto mb-2">
                    <Zap className="w-6 h-6 text-[#2763e5]" />
                  </div>
                  <div className="text-sm font-bold">Fast</div>
                  <div className="text-xs text-muted-foreground">5-min setup</div>
                </div>
              </div>
            </div>
          </div>

          {/* Urgency section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-8 text-center"
          >
            <div className="inline-flex items-center gap-2 border-4 border-foreground bg-orange-500 px-6 py-3 shadow-[4px_4px_0px_0px_#000000]">
              <Clock className="w-5 h-5 text-white" />
              <span className="text-sm font-bold text-white">
                Special offer expires in 24 hours - Get 50% off your first month!
              </span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
