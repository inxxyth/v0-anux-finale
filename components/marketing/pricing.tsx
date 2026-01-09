"use client"

import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Check } from "lucide-react"
import Link from "next/link"
import { PLANS } from "@/lib/products"

export function Pricing() {
  return (
    <section id="pricing" className="border-b-4 border-foreground bg-background py-20 md:py-32">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16 text-center"
        >
          <h2 className="mb-4 text-3xl font-black md:text-5xl">Simple, Transparent Pricing</h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Choose the plan that fits your learning journey. No hidden fees, cancel anytime.
          </p>
        </motion.div>

        <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-2">
          {PLANS.map((plan, index) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className={`relative border-4 border-foreground bg-background p-8 shadow-[8px_8px_0px_0px_#0a0a0a] ${
                plan.id === "educator" ? "md:-mt-4 md:mb-4" : ""
              }`}
            >
              {plan.id === "educator" && (
                <div className="absolute -right-2 -top-4 border-4 border-foreground bg-primary px-4 py-1 shadow-[4px_4px_0px_0px_#0a0a0a]">
                  <span className="text-sm font-bold text-white">POPULAR</span>
                </div>
              )}
              <h3 className="mb-2 text-2xl font-bold">{plan.name}</h3>
              <p className="mb-4 text-muted-foreground">{plan.description}</p>
              <div className="mb-6">
                <span className="text-5xl font-black">${(plan.priceInCents / 100).toFixed(0)}</span>
                <span className="text-muted-foreground">/{plan.interval}</span>
              </div>
              <ul className="mb-8 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3">
                    <div className="flex h-6 w-6 items-center justify-center border-2 border-foreground bg-primary">
                      <Check className="h-4 w-4 text-white" />
                    </div>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <Button
                asChild
                className={`w-full border-4 border-foreground font-bold shadow-[6px_6px_0px_0px_#0a0a0a] hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[3px_3px_0px_0px_#0a0a0a] transition-all ${
                  plan.id === "educator" ? "h-14 text-lg" : "h-12"
                }`}
                variant={plan.id === "educator" ? "default" : "outline"}
              >
                <Link href={`/auth/signup?plan=${plan.id}`}>Get Started</Link>
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
