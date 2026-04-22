"use client"

import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Check, Sparkles, Zap, GraduationCap } from "lucide-react"
import Link from "next/link"
import { PLANS } from "@/lib/products"
import { materialButton, materialTypography } from "@/lib/material-design"
import { cn } from "@/lib/utils"

const planIcons = {
  free: GraduationCap,
  student: Zap,
  educator: Sparkles,
}

const planColors = {
  free: "bg-secondary text-secondary-foreground",
  student: "bg-primary/10 text-primary",
  educator: "bg-primary text-primary-foreground",
}

export function Pricing() {
  return (
    <section id="pricing" className="py-20 md:py-32 bg-surface-1">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-primary-100 px-4 py-2 text-sm font-medium text-primary mb-6">
            <Sparkles className="w-4 h-4" />
            <span>PRICING PLANS</span>
          </div>
          <h2 className={cn(materialTypography.headlineLarge, "mb-4 text-foreground")}>
            Simple, Transparent Pricing
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Choose the plan that fits your learning journey. No hidden fees, cancel anytime.
          </p>
        </motion.div>

        {/* Pricing Cards */}
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-3">
          {PLANS.map((plan, index) => {
            const Icon = planIcons[plan.id as keyof typeof planIcons]
            const isPopular = plan.id === "educator"
            const isFree = plan.id === "free"

            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 30, rotateX: 5 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                whileHover={{ 
                  y: -8,
                  transition: { duration: 0.3 }
                }}
                transition={{ duration: 0.6, delay: index * 0.15 }}
                viewport={{ once: true, margin: "-50px" }}
                className="relative group"
              >
                {/* Popular Badge */}
                {isPopular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                    <div className="rounded-full bg-primary px-4 py-1.5 shadow-lg">
                      <span className="text-sm font-medium text-white">Most Popular</span>
                    </div>
                  </div>
                )}

                {/* Card */}
                <div
                  className={cn(
                    "relative h-full rounded-2xl bg-card p-8 transition-shadow duration-300",
                    isPopular
                      ? "shadow-[0px_4px_6px_0px_rgba(60,64,67,0.08),0px_8px_12px_6px_rgba(60,64,67,0.04)] ring-2 ring-primary ring-offset-2"
                      : "shadow-[0px_1px_2px_0px_rgba(60,64,67,0.08),0px_1px_3px_1px_rgba(60,64,67,0.04)] hover:shadow-[0px_4px_6px_0px_rgba(60,64,67,0.08),0px_8px_12px_6px_rgba(60,64,67,0.04)]"
                  )}
                >
                  {/* Background gradient for popular plan */}
                  {isPopular && (
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent rounded-2xl pointer-events-none" />
                  )}

                  <div className="relative z-10">
                    {/* Icon */}
                    <div
                      className={cn(
                        "w-14 h-14 rounded-xl flex items-center justify-center mb-6",
                        planColors[plan.id as keyof typeof planColors]
                      )}
                    >
                      <Icon className="w-7 h-7" />
                    </div>

                    {/* Plan Name */}
                    <h3 className={cn(materialTypography.headlineSmall, "mb-2 text-foreground")}>
                      {plan.name}
                    </h3>
                    <p className="text-muted-foreground mb-6">{plan.description}</p>

                    {/* Price */}
                    <div className="mb-8">
                      <div className="flex items-baseline gap-1">
                        <span className={cn(materialTypography.displayMedium, "text-foreground")}>
                          {isFree ? "Free" : `$${(plan.priceInCents / 100).toFixed(0)}`}
                        </span>
                        {!isFree && (
                          <span className="text-muted-foreground">/{plan.interval}</span>
                        )}
                      </div>
                      {isFree && (
                        <p className="text-sm text-muted-foreground mt-1">No credit card required</p>
                      )}
                    </div>

                    {/* Features */}
                    <ul className="mb-8 space-y-4">
                      {plan.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <div
                            className={cn(
                              "w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5",
                              isPopular ? "bg-primary text-white" : "bg-primary/10 text-primary"
                            )}
                          >
                            <Check className="w-3 h-3" />
                          </div>
                          <span className="text-sm text-muted-foreground">{feature}</span>
                        </li>
                      ))}
                    </ul>

                    {/* CTA Button */}
                    <Button
                      asChild
                      className={cn(
                        "w-full h-12 font-medium transition-all duration-200",
                        isPopular
                          ? materialButton.contained
                          : isFree
                            ? "rounded-lg border-2 border-border bg-background hover:bg-secondary"
                            : materialButton.outlined
                      )}
                      variant={isPopular ? "default" : "outline"}
                    >
                      <Link href={`/auth/signup?plan=${plan.id}`}>
                        {isFree ? "Get Started Free" : isPopular ? "Start Free Trial" : "Get Started"}
                      </Link>
                    </Button>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Trust indicators */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          viewport={{ once: true }}
          className="mt-16 text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm text-muted-foreground">
            <Check className="w-4 h-4 text-success" />
            <span>14-day free trial on all paid plans • Cancel anytime</span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
